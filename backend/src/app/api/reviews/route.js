import { z } from 'zod';
import prisma from '@/lib/db';
import { getSessionUser, requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { recomputeProductRating } from '@/lib/orderHelpers';

const createReviewSchema = z.object({
  orderId: z.string().min(1),
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.string().trim().min(1)).max(8).optional().default([]),
  comment: z.string().trim().min(5, 'Ulasan minimal 5 karakter.').max(1500)
});

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  const orderId = searchParams.get('orderId');

  if (productId) {
    const reviews = await prisma.review.findMany({
      where: { productId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return ok({
      reviews: reviews.map((r) => ({
        id: r.id,
        orderId: r.orderId,
        productId: r.productId,
        buyer: r.user?.name || 'Pembeli',
        rating: r.rating,
        tags: Array.isArray(r.tags) ? r.tags : [],
        comment: r.comment,
        createdAt: r.createdAt
      }))
    });
  }

  const user = await getSessionUser(req);
  if (!user) {
    return fail('Autentikasi diperlukan untuk melihat ulasan Anda.', 'UNAUTHORIZED', 401);
  }

  const where = user.role === 'pembeli' ? { userId: user.id } : {};
  if (orderId) where.orderId = orderId;

  const reviews = await prisma.review.findMany({
    where,
    include: {
      user: { select: { id: true, name: true } },
      product: { select: { id: true, name: true, image: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  return ok({ reviews });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, createReviewSchema);
  if (bodyError) return bodyError;

  const order = await prisma.order.findUnique({
    where: { id: data.orderId },
    include: { items: true }
  });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.userId !== user.id) return fail('Pesanan ini bukan milik Anda.', 'FORBIDDEN', 403);
  if (order.status !== 'Selesai') {
    return fail('Ulasan hanya dapat diberikan untuk pesanan berstatus Selesai.', 'ORDER_NOT_COMPLETED', 409);
  }

  const purchasedItem = order.items.find((it) => it.productId === data.productId);
  if (!purchasedItem) {
    return fail('Produk tersebut tidak ada di dalam pesanan ini.', 'PRODUCT_NOT_IN_ORDER', 400);
  }

  const existing = await prisma.review.findUnique({
    where: {
      orderId_productId_userId: {
        orderId: order.id,
        productId: data.productId,
        userId: user.id
      }
    }
  });
  if (existing) {
    return fail('Anda sudah memberikan ulasan untuk produk ini pada pesanan tersebut.', 'ALREADY_REVIEWED', 409);
  }

  const created = await prisma.$transaction(async (tx) => {
    const rev = await tx.review.create({
      data: {
        orderId: order.id,
        productId: data.productId,
        userId: user.id,
        rating: data.rating,
        tags: data.tags,
        comment: data.comment
      },
      include: { user: { select: { id: true, name: true } } }
    });
    await recomputeProductRating(tx, data.productId);
    return rev;
  });

  return ok(
    {
      review: {
        id: created.id,
        orderId: created.orderId,
        productId: created.productId,
        buyer: created.user?.name || user.name,
        rating: created.rating,
        tags: Array.isArray(created.tags) ? created.tags : [],
        comment: created.comment,
        createdAt: created.createdAt
      }
    },
    201
  );
}
