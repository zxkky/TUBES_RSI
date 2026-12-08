import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  const items = db.products.filter((p) => db.wishlist.includes(p.id));
  return NextResponse.json({ wishlist: items, ids: db.wishlist });
}

export async function POST(req) {
  const { productId } = await req.json();
  const db = readDb();
  if (db.wishlist.includes(productId)) {
    db.wishlist = db.wishlist.filter((id) => id !== productId);
  } else {
    db.wishlist.push(productId);
  }
  writeDb(db);
  return NextResponse.json({ ids: db.wishlist });
}
