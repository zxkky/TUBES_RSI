import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const db = readDb();
  let orders = db.orders;
  if (status && status !== 'Semua') {
    orders = orders.filter((o) => o.status.toLowerCase() === status.toLowerCase());
  }
  return NextResponse.json({ orders });
}

export async function POST(req) {
  const body = await req.json();
  const db = readDb();
  const id = `TK-261208-${String(db.orders.length + 1).padStart(4, '0')}`;
  const items = body.items || [];
  const subtotal = items.reduce((s, i) => s + Number(i.unitPrice) * Number(i.qty), 0);
  const shippingCost = Number(body.shippingCost ?? 18000);
  const discount = Number(body.discount ?? 0);
  const total = Math.max(0, subtotal + shippingCost - discount);

  const newOrder = {
    id,
    userId: body.userId || 'USR-001',
    customerName: body.customerName || 'Ayu Pratiwi',
    customerPhone: body.customerPhone || '0812-3456-7890',
    date: '08 Des 2026, 22.55 WIB',
    status: 'Menunggu bayar',
    items,
    subtotal,
    shippingCost,
    discount,
    total,
    voucherCode: body.voucherCode || '',
    paymentMethod: body.paymentMethod || 'BCA Virtual Account',
    vaNumber: '8801 2612 0800 99',
    courierName: body.courierName || 'JNE REG',
    trackingNumber: `${(body.courierName || 'JNE').slice(0, 3).toUpperCase()}-261208-${String(db.orders.length + 1).padStart(4, '0')}`,
    pickupOtp: `PKP-${String(db.orders.length + 1).padStart(4, '0')}`,
    assignedCourierId: '',
    address: body.address || 'Jl. Melati No. 18, Kebayoran Baru, Jakarta Selatan 12120',
    note: body.note || '',
    pod: null
  };

  db.orders.unshift(newOrder);
  if (body.clearSelectedCart) {
    db.cart = db.cart.filter((c) => !c.selected);
  }
  writeDb(db);
  return NextResponse.json({ order: newOrder }, { status: 201 });
}

export async function PATCH(req) {
  const body = await req.json();
  const db = readDb();

  if (body.action === 'pickup-all') {
    let updated = 0;
    db.orders.forEach((o) => {
      if (o.status === 'Menunggu Pickup') {
        o.status = 'Dalam Pengiriman';
        updated++;
      }
    });
    writeDb(db);
    return NextResponse.json({ ok: true, updated });
  }

  const idx = db.orders.findIndex((o) => o.id === body.id || o.trackingNumber === body.trackingNumber);
  if (idx < 0) return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });

  db.orders[idx] = { ...db.orders[idx], ...body };
  writeDb(db);
  return NextResponse.json({ order: db.orders[idx] });
}
