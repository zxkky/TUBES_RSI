import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';

const addCartSchema = z.object({
  productId: z.string().min(1),
  variant: z.string().trim().min(1).max(60).optional().default('Default'),
  qty: z.number().int().min(1).max(99).optional().default(1)
});

const patchCartSchema = z.object({
  id: z.string().min(1).optional(),
  qty: z.number().int().min(1).max(99).optional(),
  selected: z.boolean().optional(),
  variant: z.string().trim().min(1).max(60).optional(),
  selectAll: z.boolean().optional()
});

async function loadCart(userId) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: { seller: { select: { id: true, name: true, storeName: true } } }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return items.map((item) => ({
    id: item.id,
    productId: item.productId,
    variant: item.variant,
    qty: item.qty,
    selected: item.selected,
    product: item.product
      ? {
          id: item.product.id,
          sellerId: item.product.sellerId,
          sellerName: item.product.seller?.storeName || item.product.seller?.name || 'MESGo Store',
          name: item.product.name,
          category: item.product.category,
          price: item.product.price,
          originalPrice: item.product.originalPrice,
          stock: item.product.stock,
          status: item.product.status,
          image: item.product.image,
          colors: item.product.colors
        }
      : null
  }));
}

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const items = await loadCart(user.id);
  const subtotal = items
    .filter((i) => i.selected && i.product)
    .reduce((acc, i) => acc + i.product.price * i.qty, 0);

  return ok({ items, subtotal });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, addCartSchema);
  if (bodyError) return bodyError;

  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product || ['Draft', 'Nonaktif'].includes(product.status)) {
    return fail('Produk tidak tersedia.', 'NOT_FOUND', 404);
  }

  const existing = await prisma.cartItem.findUnique({
    where: {
      userId_productId_variant: {
        userId: user.id,
        productId: data.productId,
        variant: data.variant
      }
    }
  });

  const nextQty = (existing?.qty || 0) + data.qty;
  if (nextQty > product.stock) {
    return fail(
      `Stok tersisa untuk ${product.name} hanya ${product.stock} unit.`,
      'INSUFFICIENT_STOCK',
      409
    );
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { qty: nextQty, selected: true }
    });
  } else {
    await prisma.cartItem.create({
      data: {
        userId: user.id,
        productId: data.productId,
        variant: data.variant,
        qty: data.qty,
        selected: true
      }
    });
  }

  const items = await loadCart(user.id);
  return ok({ items }, 201);
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, patchCartSchema);
  if (bodyError) return bodyError;

  if (data.selectAll !== undefined) {
    await prisma.cartItem.updateMany({
      where: { userId: user.id },
      data: { selected: data.selectAll }
    });
    const items = await loadCart(user.id);
    return ok({ items });
  }

  if (!data.id) {
    return fail('ID item keranjang wajib diisi.', 'MISSING_ID', 400);
  }

  const existing = await prisma.cartItem.findFirst({
    where: { id: data.id, userId: user.id },
    include: { product: true }
  });
  if (!existing) {
    return fail('Item keranjang tidak ditemukan.', 'NOT_FOUND', 404);
  }

  if (data.qty !== undefined && data.qty > existing.product.stock) {
    return fail(
      `Maksimal stok tersedia hanya ${existing.product.stock} unit.`,
      'INSUFFICIENT_STOCK',
      409
    );
  }

  await prisma.cartItem.update({
    where: { id: existing.id },
    data: {
      ...(data.qty !== undefined ? { qty: data.qty } : {}),
      ...(data.selected !== undefined ? { selected: data.selected } : {}),
      ...(data.variant !== undefined ? { variant: data.variant } : {})
    }
  });

  const items = await loadCart(user.id);
  return ok({ items });
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const all = searchParams.get('all');

  if (all === '1') {
    await prisma.cartItem.deleteMany({ where: { userId: user.id } });
  } else if (id) {
    await prisma.cartItem.deleteMany({ where: { id, userId: user.id } });
  } else {
    return fail('Parameter id atau all=1 diperlukan.', 'MISSING_PARAM', 400);
  }

  const items = await loadCart(user.id);
  return ok({ items });
}
