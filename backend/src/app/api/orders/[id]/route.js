import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { cancelExpiredUnpaidOrders, serializeOrder } from '@/lib/orderHelpers';

const ORDER_INCLUDE = {
  buyer: { select: { id: true, name: true } },
  seller: { select: { id: true, name: true, storeName: true } },
  assignedCourier: { select: { id: true, name: true } },
  items: true,
  payments: { orderBy: { createdAt: 'desc' } },
  pod: true,
  reviews: true,
  complaints: true
};

export async function GET(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli', 'penjual', 'kurir', 'internal']);
  if (errorResponse) return errorResponse;

  await cancelExpiredUnpaidOrders();

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: ORDER_INCLUDE
  });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);

  const isOwner =
    order.userId === user.id ||
    order.sellerId === user.id ||
    order.assignedCourierId === user.id ||
    (user.role === 'internal' && ['gudang', 'keuangan', 'cs'].includes(user.division));

  if (!isOwner) {
    return fail('Anda tidak diizinkan melihat pesanan ini.', 'FORBIDDEN', 403);
  }

  return ok({ order: serializeOrder(order, user) });
}
