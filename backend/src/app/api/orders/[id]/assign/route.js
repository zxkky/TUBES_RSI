import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import {
  formatTimeStamp,
  generatePickupOtp,
  generateTrackingNumber,
  serializeOrder
} from '@/lib/orderHelpers';

const assignSchema = z.object({
  courierId: z.string().min(1, 'ID kurir wajib dipilih.')
});

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['internal'], ['gudang']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, assignSchema);
  if (bodyError) return bodyError;

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.status !== 'Menunggu Pickup') {
    return fail(
      `Hanya pesanan berstatus Menunggu Pickup yang dapat ditugaskan ke kurir (saat ini: ${order.status}).`,
      'INVALID_STATUS',
      409
    );
  }

  const courier = await prisma.user.findUnique({ where: { id: data.courierId } });
  if (!courier || courier.role !== 'kurir') {
    return fail('User yang dipilih bukan kurir yang valid.', 'INVALID_COURIER', 400);
  }

  const now = new Date();
  const trackingNumber = order.trackingNumber || generateTrackingNumber();
  const pickupOtp = order.pickupOtp || generatePickupOtp();

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      assignedCourierId: courier.id,
      trackingNumber,
      pickupOtp,
      timeline: [
        ...(Array.isArray(order.timeline) ? order.timeline : []),
        {
          time: formatTimeStamp(now),
          label: `Gudang (${user.name}) menugaskan kurir ${courier.name} (${trackingNumber})`,
          actor: 'gudang'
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
