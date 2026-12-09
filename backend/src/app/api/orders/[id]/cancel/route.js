import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import { cancelExpiredUnpaidOrders, formatTimeStamp, serializeOrder } from '@/lib/orderHelpers';

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  await cancelExpiredUnpaidOrders();

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true }
  });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.userId !== user.id) return fail('Pesanan ini bukan milik Anda.', 'FORBIDDEN', 403);

  try {
    assertTransition(order, 'Dibatalkan', 'pembeli');
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const guard = await tx.order.updateMany({
      where: { id: order.id, status: 'Menunggu bayar' },
      data: {
        status: 'Dibatalkan',
        paymentStatus: 'Dibatalkan',
        timeline: [
          ...(Array.isArray(order.timeline) ? order.timeline : []),
          {
            time: formatTimeStamp(now),
            label: 'Pesanan dibatalkan oleh pembeli',
            actor: 'pembeli'
          }
        ]
      }
    });
    if (guard.count !== 1) return null;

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
          actorId: user.id,
          orderId: order.id,
          delta: item.qty,
          previousStock: prod.stock,
          newStock: nextStock,
          reason: 'buyer_cancel_restore',
          note: `Pembatalan pesanan ${order.id} oleh pembeli`
        }
      });
    }

    if (order.voucherCode) {
      await tx.voucher.updateMany({
        where: { code: order.voucherCode, used: { gt: 0 } },
        data: { used: { decrement: 1 } }
      });
    }

    await tx.payment.updateMany({
      where: { orderId: order.id, status: { in: ['pending', 'uploaded'] } },
      data: { status: 'expired' }
    });

    return tx.order.findUnique({
      where: { id: order.id },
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

  if (!updated) {
    return fail('Status pesanan sudah berubah.', 'INVALID_TRANSITION', 409);
  }

  return ok({ order: serializeOrder(updated, user) });
}
