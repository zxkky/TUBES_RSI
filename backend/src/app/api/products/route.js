import crypto from 'node:crypto';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getSessionUser, requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';

const createProductSchema = z.object({
  name: z.string().trim().min(3, 'Nama produk minimal 3 karakter.').max(140),
  category: z.string().trim().min(2).max(60),
  sku: z.string().trim().min(2).max(60),
  price: z.number().int().min(1000, 'Harga minimal Rp 1.000.'),
  originalPrice: z.number().int().min(0).optional().default(0),
  stock: z.number().int().min(0).max(100000),
  isFlashSale: z.boolean().optional().default(false),
  badge: z.string().trim().max(40).optional().nullable(),
  status: z.enum(['Aktif', 'Draft', 'Stok Menipis', 'Habis', 'Nonaktif']).optional().default('Aktif'),
  description: z.string().trim().min(5, 'Deskripsi produk minimal 5 karakter.').max(4000),
  specs: z.array(z.tuple([z.string(), z.string()])).optional().default([]),
  colors: z.array(z.string().trim().min(1)).optional().default(['Default']),
  image: z.string().trim().min(1, 'URL gambar wajib diisi.'),
  gallery: z.array(z.string().trim().min(1)).optional().nullable()
});

function serializeProduct(p) {
  return {
    ...p,
    sellerName: p.seller?.storeName || p.seller?.name || 'MESGo Store',
    gallery: Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image]
  };
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const category = searchParams.get('category');
  const search = searchParams.get('search') || searchParams.get('q') || '';
  const flashSale = searchParams.get('flashSale');
  const sort = searchParams.get('sort') || 'popular';
  const mine = searchParams.get('mine');

  if (id) {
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
      product: serializeProduct(product),
      reviews: product.reviews.map((r) => ({
        id: r.id,
        orderId: r.orderId,
        productId: r.productId,
        userId: r.userId,
        buyer: r.user?.name || 'Pembeli',
        rating: r.rating,
        tags: Array.isArray(r.tags) ? r.tags : [],
        comment: r.comment,
        date: new Date(r.createdAt).toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }),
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

  let viewer = null;
  const where = {};

  if (mine === '1') {
    const { user, errorResponse } = await requireAuth(req, ['penjual']);
    if (errorResponse) return errorResponse;
    viewer = user;
    where.sellerId = user.id;
  } else {
    viewer = await getSessionUser(req);
    const canSeeHidden = viewer && viewer.role === 'internal';
    if (!canSeeHidden) {
      where.status = { notIn: ['Draft', 'Nonaktif'] };
    }
  }

  if (category && category !== 'Semua') {
    where.category = category;
  }
  if (flashSale === 'true') {
    where.isFlashSale = true;
  }
  if (search.trim()) {
    const kw = search.trim();
    where.OR = [
      { name: { contains: kw } },
      { category: { contains: kw } },
      { sku: { contains: kw } }
    ];
  }

  let orderBy = [{ sold: 'desc' }, { createdAt: 'desc' }];
  if (sort === 'newest') orderBy = [{ createdAt: 'desc' }];
  else if (sort === 'price_asc') orderBy = [{ price: 'asc' }];
  else if (sort === 'price_desc') orderBy = [{ price: 'desc' }];
  else if (sort === 'rating') orderBy = [{ rating: 'desc' }];

  const rows = await prisma.product.findMany({
    where,
    include: { seller: { select: { id: true, name: true, storeName: true } } },
    orderBy
  });

  return ok({ products: rows.map(serializeProduct) });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['penjual']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, createProductSchema);
  if (bodyError) return bodyError;

  const skuUpper = data.sku.toUpperCase();
  const existingSku = await prisma.product.findUnique({ where: { sku: skuUpper } });
  if (existingSku) {
    return fail(`SKU ${skuUpper} sudah digunakan produk lain.`, 'SKU_EXISTS', 409);
  }

  const productId = `PRD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const computedStatus =
    data.status === 'Draft' || data.status === 'Nonaktif'
      ? data.status
      : data.stock <= 0
        ? 'Habis'
        : data.stock <= 5
          ? 'Stok Menipis'
          : 'Aktif';

  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        id: productId,
        sellerId: user.id,
        name: data.name,
        category: data.category,
        sku: skuUpper,
        price: data.price,
        originalPrice: data.originalPrice || data.price,
        stock: data.stock,
        rating: 0,
        reviewsCount: 0,
        sold: 0,
        isFlashSale: data.isFlashSale,
        badge: data.badge || (data.isFlashSale ? 'FLASH' : 'BARU'),
        status: computedStatus,
        description: data.description,
        specs: data.specs,
        colors: data.colors,
        image: data.image,
        gallery: data.gallery && data.gallery.length > 0 ? data.gallery : [data.image]
      },
      include: { seller: { select: { id: true, name: true, storeName: true } } }
    });

    if (data.stock > 0) {
      await tx.stockMovement.create({
        data: {
          productId: created.id,
          actorId: user.id,
          delta: data.stock,
          previousStock: 0,
          newStock: data.stock,
          reason: 'restock',
          note: 'Produk baru ditambahkan penjual'
        }
      });
    }

    return created;
  });

  return ok({ product: serializeProduct(product) }, 201);
}
