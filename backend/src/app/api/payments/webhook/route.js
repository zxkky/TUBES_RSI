import crypto from 'node:crypto';
import { z } from 'zod';
import prisma from '@/lib/db';
import { fail, ok } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import { formatTimeStamp, serializeOrder } from '@/lib/orderHelpers';

const webhookSchema = z.object({
  order_id: z.string().min(1),
  status_code: z.string().optional().default('200'),
  gross_amount: z.union([z.string(), z.number()]),
  transaction_status: z.enum(['settlement', 'capture', 'paid', 'expire', 'cancel', 'deny']),
  signature_key: z.string().optional(),
  transaction_id: z.string().optional(),
  payment_type: z.string().optional()
});

function timingSafeMatch(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

export async function POST(req) {
  const rawText = await req.text();
  let rawJson;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    return fail('Payload webhook tidak valid.', 'INVALID_JSON', 400);
  }

  const parsed = webhookSchema.safeParse(rawJson);
  if (!parsed.success) {
    return fail('Format payload webhook tidak sesuai.', 'VALIDATION_ERROR', 400);
  }

  const payload = parsed.data;
  const serverKey =
    process.env.MIDTRANS_SERVER_KEY ||
    process.env.PAYMENT_WEBHOOK_SECRET ||
    '';

  if (!serverKey) {
    return fail('Webhook secret belum dikonfigurasi pada server.', 'CONFIG_ERROR', 500);
  }

  const grossStr = String(payload.gross_amount);
  const expectedSha512 = crypto
    .createHash('sha512')
    .update(`${payload.order_id}${payload.status_code}${grossStr}${serverKey}`)
    .digest('hex');

  const expectedHmac256 = crypto
    .createHmac('sha256', serverKey)
    .update(rawText)
    .digest('hex');

  const headerSig = req.headers.get('x-webhook-signature') || '';
  const bodySig = payload.signature_key || '';

  const validSig =
    timingSafeMatch(bodySig.toLowerCase(), expectedSha512.toLowerCase()) ||
    timingSafeMatch(headerSig.toLowerCase(), expectedHmac256.toLowerCase());

  if (!validSig) {
    return fail('Signature webhook tidak valid.', 'INVALID_SIGNATURE', 401);
  }

  const order = await prisma.order.findUnique({
    where: { id: payload.order_id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: 'desc' } },
      buyer: { select: { id: true, name: true } },
      seller: { select: { id: true, name: true, storeName: true } },
      assignedCourier: { select: { id: true, name: true } }
    }
  });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);

  if (Number(payload.gross_amount) !== order.total) {
    return fail('Nominal pembayaran tidak sesuai total pesanan.', 'AMOUNT_MISMATCH', 400);
  }

  const isSuccess = ['settlement', 'capture', 'paid'].includes(payload.transaction_status);
  if (!isSuccess) {
    if (order.status === 'Menunggu bayar') {
      assertTransition(order, 'Dibatalkan', 'system');
      const now = new Date();
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'Dibatalkan',
            paymentStatus: 'Dibatalkan',
            timeline: [
              ...(Array.isArray(order.timeline) ? order.timeline : []),
              {
                time: formatTimeStamp(now),
                label: `Pembayaran ${payload.transaction_status} via gateway`,
                actor: 'system'
              }
            ]
          }
        });
        for (const item of order.items) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (!prod) continue;
          const nextStock = prod.stock + item.qty;
          await tx.product.update({
            where: { id: prod.id },
            data: {
              stock: nextStock,
              sold: Math.max(0, prod.sold - item.qty),
              status: nextStock > 5 ? 'Aktif' : nextStock > 0 ? 'Stok Menipis' : 'Habis'
            }
          });
          await tx.stockMovement.create({
            data: {
              productId: prod.id,
              orderId: order.id,
              delta: item.qty,
              previousStock: prod.stock,
              newStock: nextStock,
              reason: 'webhook_cancel_restore',
              note: `Webhook gateway status ${payload.transaction_status}`
            }
          });
        }
        if (order.voucherCode) {
          await tx.voucher.updateMany({
            where: { code: order.voucherCode, used: { gt: 0 } },
            data: { used: { decrement: 1 } }
          });
        }
      });
    }
    return ok({ ok: true, status: 'Dibatalkan' });
  }

  if (order.status === 'Diproses' && order.paymentStatus === 'Lunas') {
    return ok({ ok: true, idempotent: true, order: serializeOrder(order) });
  }

  try {
    assertTransition(order, 'Diproses', 'system');
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const payment = order.payments?.[0];
    if (payment) {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'verified',
          externalRef: payload.transaction_id || `WH-${Date.now()}`,
          rawWebhook: rawJson,
          paidAt: now
        }
      });
    } else {
      await tx.payment.create({
        data: {
          orderId: order.id,
          method: payload.payment_type || order.paymentMethod,
          amount: order.total,
          status: 'verified',
          externalRef: payload.transaction_id || `WH-${Date.now()}`,
          rawWebhook: rawJson,
          paidAt: now
        }
      });
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: 'Diproses',
        paymentStatus: 'Lunas',
        paidAt: now,
        timeline: [
          ...(Array.isArray(order.timeline) ? order.timeline : []),
          {
            time: formatTimeStamp(now),
            label: 'Pembayaran lunas terkonfirmasi via Payment Gateway Webhook',
            actor: 'system'
          }
        ]
      },
      include: {
        buyer: { select: { id: true, name: true } },
        seller: { select: { id: true, name: true, storeName: true } },
        assignedCourier: { select: { id: true, name: true } },
        items: true,
        payments: { orderBy: { createdAt: 'desc' } },
        pod: true,
        reviews: true,
        complaints: true
      }
    });
  });

  return ok({ ok: true, order: serializeOrder(updated) });
}
