import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    ok: true,
    service: 'MESGo Next.js Backend API',
    counts: {
      users: db.users.length,
      products: db.products.length,
      orders: db.orders.length,
      vouchers: db.vouchers.length
    }
  });
}
