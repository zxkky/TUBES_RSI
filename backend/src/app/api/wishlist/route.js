import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';

const toggleWishlistSchema = z.object({
  productId: z.string().min(1)
});

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const rows = await prisma.wishlist.findMany({
    where: { userId: user.id },
    include: { product: true },
    orderBy: { createdAt: 'desc' }
  });

  return ok({
    productIds: rows.map((r) => r.productId),
    items: rows.map((r) => r.product).filter(Boolean)
  });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, toggleWishlistSchema);
  if (bodyError) return bodyError;

  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) {
    return fail('Produk tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const existing = await prisma.wishlist.findUnique({
    where: {
      userId_productId: {
        userId: user.id,
        productId: data.productId
      }
    }
  });

  let wishlisted = false;
  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlist.create({
      data: { userId: user.id, productId: data.productId }
    });
    wishlisted = true;
  }

  const rows = await prisma.wishlist.findMany({
    where: { userId: user.id },
    select: { productId: true }
  });

  return ok({ wishlisted, productIds: rows.map((r) => r.productId) });
}
