import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ vouchers: db.vouchers });
}

export async function POST(req) {
  const body = await req.json();
  const db = readDb();
  const newVoucher = {
    code: String(body.code || 'PROMO20').toUpperCase(),
    title: body.title || 'Promo Baru',
    type: body.type || 'fixed',
    value: Number(body.value || 25000),
    maxDiscount: Number(body.maxDiscount || body.value || 25000),
    minSpend: Number(body.minSpend || 0),
    quota: Number(body.quota || 200),
    used: 0,
    period: body.period || '01–31 Des 2026',
    status: body.status || 'Aktif',
    description: body.description || 'Voucher promo MESGo.'
  };
  const idx = db.vouchers.findIndex((v) => v.code === newVoucher.code);
  if (idx >= 0) db.vouchers[idx] = { ...db.vouchers[idx], ...newVoucher };
  else db.vouchers.unshift(newVoucher);
  writeDb(db);
  return NextResponse.json({ voucher: newVoucher }, { status: 201 });
}
