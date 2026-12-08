import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  const enriched = db.cart
    .map((c) => {
      const p = db.products.find((pr) => pr.id === c.productId);
      return p ? { ...c, product: p } : null;
    })
    .filter(Boolean);
  return NextResponse.json({ cart: enriched });
}

export async function POST(req) {
  const { productId, variant = 'Putih', qty = 1 } = await req.json();
  const db = readDb();
  const existing = db.cart.find((c) => c.productId === productId && c.variant === variant);
  if (existing) {
    existing.qty += Number(qty);
  } else {
    db.cart.push({
      id: `CRT-${Date.now()}`,
      productId,
      variant,
      qty: Number(qty),
      selected: true
    });
  }
  writeDb(db);
  return NextResponse.json({ ok: true, count: db.cart.reduce((s, c) => s + c.qty, 0) });
}

export async function PATCH(req) {
  const { id, qty, selected } = await req.json();
  const db = readDb();
  const item = db.cart.find((c) => c.id === id);
  if (!item) return NextResponse.json({ error: 'Item tidak ditemukan' }, { status: 404 });
  if (qty !== undefined) {
    if (qty <= 0) {
      db.cart = db.cart.filter((c) => c.id !== id);
    } else {
      item.qty = Number(qty);
    }
  }
  if (selected !== undefined) item.selected = Boolean(selected);
  writeDb(db);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const db = readDb();
  if (id) {
    db.cart = db.cart.filter((c) => c.id !== id);
  } else {
    db.cart = db.cart.filter((c) => !c.selected);
  }
  writeDb(db);
  return NextResponse.json({ ok: true });
}
