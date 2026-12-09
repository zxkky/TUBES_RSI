import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { cancelExpiredUnpaidOrders, formatTimeStamp, serializeOrder } from '@/lib/orderHelpers';

const proofSchema = z.object({
  orderId: z.string().min(1),
  proofUrl: z.string().trim().min(1, 'Bukti transfer wajib diunggah.'),
  senderName: z.string().trim().min(2, 'Nama pengirim wajib diisi.').max(100),
  senderBank: z.string().trim().min(2, 'Bank / e-wallet pengirim wajib diisi.').max(60)
});

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  await cancelExpiredUnpaidOrders();

  const { data, errorResponse: bodyError } = await parseBody(req, proofSchema);
  if (bodyError) return bodyError;

  const order = await prisma.order.findUnique({
    where: { id: data.orderId },
    include: { payments: { orderBy: { createdAt: 'desc' } } }
  });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.userId !== user.id) return fail('Pesanan ini bukan milik Anda.', 'FORBIDDEN', 403);
  if (order.status !== 'Menunggu bayar') {
    return fail(`Pesanan berstatus "${order.status}" tidak dapat unggah bukti bayar.`, 'INVALID_STATUS', 409);
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const existingPayment = order.payments?.[0];
    if (existingPayment) {
      await tx.payment.update({
        where: { id: existingPayment.id },
        data: {
          status: 'uploaded',
          proofUrl: data.proofUrl,
          senderName: data.senderName,
          senderBank: data.senderBank,
          rejectionReason: null
        }
      });
    } else {
      await tx.payment.create({
        data: {
          orderId: order.id,
          method: order.paymentMethod,
          amount: order.total,
          status: 'uploaded',
          vaNumber: order.vaNumber,
          proofUrl: data.proofUrl,
          senderName: data.senderName,
          senderBank: data.senderBank
        }
      });
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'Menunggu Verifikasi',
        timeline: [
          ...(Array.isArray(order.timeline) ? order.timeline : []),
          {
            time: formatTimeStamp(now),
            label: `Bukti transfer dari ${data.senderName} (${data.senderBank}) diunggah, menunggu verifikasi Keuangan`,
            actor: 'pembeli'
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
