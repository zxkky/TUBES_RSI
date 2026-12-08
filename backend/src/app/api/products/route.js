import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const q = (searchParams.get('q') || '').toLowerCase();
  const db = readDb();
  let items = db.products;
  if (category && category !== 'Semua') {
    items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (q) {
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }
  return NextResponse.json({ products: items });
}

export async function POST(req) {
  const body = await req.json();
  const db = readDb();
  const newProd = {
    id: `PRD-${String(db.products.length + 1).padStart(3, '0')}`,
    sku: body.sku || `SKU-${Date.now().toString().slice(-4)}`,
    name: body.name || 'Produk Baru MESGo',
    category: body.category || 'Audio',
    price: Number(body.price || 199000),
    originalPrice: Number(body.originalPrice || Math.round((body.price || 199000) * 1.2)),
    discountPercent: 17,
    stock: Number(body.stock || 25),
    restockThreshold: Number(body.restockThreshold || 10),
    rack: body.rack || 'A-01-01',
    rating: 5.0,
    reviewsCount: 0,
    soldCount: 0,
    variants: body.variants || ['Putih', 'Hitam'],
    description: body.description || 'Produk resmi MESGo Official dengan garansi.',
    specs: body.specs || { Garansi: 'Garansi resmi 12 bulan' },
    videoDuration: '01:30',
    image:
      body.image ||
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
    badge: 'BARU'
  };
  db.products.unshift(newProd);
  writeDb(db);
  return NextResponse.json({ product: newProd }, { status: 201 });
}

export async function PATCH(req) {
  const body = await req.json();
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === body.id || p.sku === body.sku);
  if (idx < 0) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
  db.products[idx] = { ...db.products[idx], ...body };
  writeDb(db);
  return NextResponse.json({ product: db.products[idx] });
}
