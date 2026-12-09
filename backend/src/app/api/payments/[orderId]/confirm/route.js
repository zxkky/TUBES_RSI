import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import { cancelExpiredUnpaidOrders, formatTimeStamp, serializeOrder } from '@/lib/orderHelpers';

const confirmSchema = z.object({
  action: z.enum(['approve', 'reject']),
  reason: z.string().trim().max(300).optional()
});

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['internal'], ['keuangan']);
  if (errorResponse) return errorResponse;

  await cancelExpiredUnpaidOrders();

  const { data, errorResponse: bodyError } = await parseBody(req, confirmSchema);
  if (bodyError) return bodyError;

  const { orderId } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: { orderBy: { createdAt: 'desc' } } }
  });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);

  if (data.action === 'approve') {
    try {
      assertTransition(order, 'Diproses', 'keuangan');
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
            verifiedById: user.id,
            rejectionReason: null,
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
              label: `Pembayaran diverifikasi oleh Keuangan (${user.name}), pesanan diteruskan ke penjual`,
              actor: 'keuangan'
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

    return ok({ order: serializeOrder(updated, user) });
  }

  if (order.status !== 'Menunggu bayar') {
    return fail('Hanya pesanan Menunggu bayar yang bukti bayarnya dapat ditolak.', 'INVALID_STATUS', 409);
  }

  const rejectReason = data.reason?.trim() || 'Nominal atau bukti transfer tidak sesuai.';
  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const payment = order.payments?.[0];
    if (payment) {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'rejected',
          verifiedById: user.id,
          rejectionReason: rejectReason
        }
      });
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'Bukti Ditolak',
        timeline: [
          ...(Array.isArray(order.timeline) ? order.timeline : []),
          {
            time: formatTimeStamp(now),
            label: `Bukti transfer ditolak Keuangan (${user.name}): ${rejectReason}`,
            actor: 'keuangan'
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

  return ok({ order: serializeOrder(updated, user) });
}
