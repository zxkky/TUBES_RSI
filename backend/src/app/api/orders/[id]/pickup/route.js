import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import { formatTimeStamp, serializeOrder } from '@/lib/orderHelpers';

const pickupSchema = z.object({
  code: z.string().trim().min(4, 'Masukkan OTP pickup atau nomor resi pesanan.')
});

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['kurir']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, pickupSchema);
  if (bodyError) return bodyError;

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.assignedCourierId !== user.id) {
    return fail('Pesanan ini tidak ditugaskan ke akun kurir Anda.', 'FORBIDDEN', 403);
  }

  try {
    assertTransition(order, 'Dalam Pengiriman', 'kurir');
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }

  const submitted = data.code.trim();
  const otpMatch = Boolean(order.pickupOtp) && submitted === order.pickupOtp;
  const resiMatch =
    Boolean(order.trackingNumber) && submitted.toUpperCase() === order.trackingNumber.toUpperCase();

  if (!otpMatch && !resiMatch) {
    return fail('Kode OTP pickup atau nomor resi tidak cocok untuk pesanan ini.', 'INVALID_PICKUP_CODE', 400);
  }

  const now = new Date();
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: 'Dalam Pengiriman',
      pickedUpAt: now,
      timeline: [
        ...(Array.isArray(order.timeline) ? order.timeline : []),
        {
          time: formatTimeStamp(now),
          label: `Kurir ${user.name} memverifikasi pickup gudang (${resiMatch ? 'Resi' : 'OTP'}) & memulai pengiriman`,
          actor: 'kurir'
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

  return ok({ order: serializeOrder(updated, user) });
}
