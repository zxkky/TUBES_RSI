import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';

const sellerPatchSchema = z.object({
  name: z.string().trim().min(3).max(140).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  price: z.number().int().min(1000).optional(),
  originalPrice: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).max(100000).optional(),
  isFlashSale: z.boolean().optional(),
  badge: z.string().trim().max(40).nullable().optional(),
  status: z.enum(['Aktif', 'Draft', 'Stok Menipis', 'Habis', 'Nonaktif']).optional(),
  description: z.string().trim().min(5).max(4000).optional(),
  specs: z.array(z.tuple([z.string(), z.string()])).optional(),
  colors: z.array(z.string().trim().min(1)).optional(),
  image: z.string().trim().min(1).optional(),
  gallery: z.array(z.string().trim().min(1)).nullable().optional(),
  stockNote: z.string().trim().max(200).optional()
});

const warehouseStockPatchSchema = z.object({
  stock: z.number().int().min(0).max(100000),
  status: z.enum(['Aktif', 'Stok Menipis', 'Habis', 'Nonaktif']).optional(),
  stockNote: z.string().trim().max(200).optional()
});

export async function GET(_req, context) {
  const { id } = await context.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      seller: { select: { id: true, name: true, storeName: true } },
      reviews: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      },
      discussions: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      }
    }
  });
  if (!product) return fail('Produk tidak ditemukan.', 'NOT_FOUND', 404);

  return ok({
    product: {
      ...product,
      sellerName: product.seller?.storeName || product.seller?.name || 'MESGo Store',
      gallery: Array.isArray(product.gallery) && product.gallery.length > 0 ? product.gallery : [product.image]
    },
    reviews: product.reviews.map((r) => ({
      id: r.id,
      orderId: r.orderId,
      productId: r.productId,
      userId: r.userId,
      buyer: r.user?.name || 'Pembeli',
      rating: r.rating,
      tags: Array.isArray(r.tags) ? r.tags : [],
      comment: r.comment,
      createdAt: r.createdAt
    })),
    discussions: product.discussions.map((d) => ({
      id: d.id,
      productId: d.productId,
      userId: d.userId,
      authorName: d.user?.name || 'Pembeli',
      authorRole: d.authorRole,
      question: d.question,
      answer: d.answer,
      answeredAt: d.answeredAt,
      createdAt: d.createdAt
    }))
  });
}

export async function PATCH(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['penjual', 'internal'], ['gudang']);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return fail('Produk tidak ditemukan.', 'NOT_FOUND', 404);

  if (user.role === 'penjual' && existing.sellerId !== user.id) {
    return fail('Anda hanya dapat mengubah produk milik toko Anda sendiri.', 'FORBIDDEN', 403);
  }

  const schema = user.role === 'internal' ? warehouseStockPatchSchema : sellerPatchSchema;
  const { data, errorResponse: bodyError } = await parseBody(req, schema);
  if (bodyError) return bodyError;

  const { stockNote, ...fields } = data;
  const nextStock = fields.stock !== undefined ? fields.stock : existing.stock;

  if (fields.status === undefined && fields.stock !== undefined && existing.status !== 'Draft' && existing.status !== 'Nonaktif') {
    fields.status = nextStock <= 0 ? 'Habis' : nextStock <= 5 ? 'Stok Menipis' : 'Aktif';
  }

  const updated = await prisma.$transaction(async (tx) => {
    const prod = await tx.product.update({
      where: { id },
      data: fields,
      include: { seller: { select: { id: true, name: true, storeName: true } } }
    });

    if (fields.stock !== undefined && fields.stock !== existing.stock) {
      await tx.stockMovement.create({
        data: {
          productId: prod.id,
          actorId: user.id,
          delta: fields.stock - existing.stock,
          previousStock: existing.stock,
          newStock: fields.stock,
          reason: user.role === 'internal' ? 'restock' : 'manual_adjust',
          note:
            stockNote ||
            (user.role === 'internal'
              ? `Penyesuaian stok gudang oleh ${user.name}`
              : `Update stok penjual oleh ${user.name}`)
        }
      });
    }

    return prod;
  });

  return ok({ product: updated });
}

export async function DELETE(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['penjual']);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return fail('Produk tidak ditemukan.', 'NOT_FOUND', 404);
  if (existing.sellerId !== user.id) {
    return fail('Anda hanya dapat menghapus produk milik toko Anda sendiri.', 'FORBIDDEN', 403);
  }

  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    const archived = await prisma.product.update({
      where: { id },
      data: { status: 'Nonaktif', stock: 0 }
    });
    return ok({ deleted: false, archived: true, product: archived });
  }

  await prisma.product.delete({ where: { id } });
  return ok({ deleted: true });
}
