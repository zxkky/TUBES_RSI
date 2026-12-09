import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import {
  formatTimeStamp,
  generatePickupOtp,
  generateTrackingNumber,
  serializeOrder
} from '@/lib/orderHelpers';

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['penjual']);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.sellerId !== user.id) {
    return fail('Pesanan ini bukan milik toko Anda.', 'FORBIDDEN', 403);
  }

  try {
    assertTransition(order, 'Menunggu Pickup', 'penjual');
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }

  const now = new Date();
  const trackingNumber = order.trackingNumber || generateTrackingNumber();
  const pickupOtp = order.pickupOtp || generatePickupOtp();

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: 'Menunggu Pickup',
      trackingNumber,
      pickupOtp,
      readyAt: now,
      timeline: [
        ...(Array.isArray(order.timeline) ? order.timeline : []),
        {
          time: formatTimeStamp(now),
          label: `Penjual (${user.storeName || user.name}) mengemas pesanan dan menandai siap pickup (${trackingNumber})`,
          actor: 'penjual'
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
