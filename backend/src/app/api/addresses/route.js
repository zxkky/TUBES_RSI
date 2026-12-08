import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ addresses: db.addresses });
}

export async function POST(req) {
  const body = await req.json();
  const db = readDb();
  const newAddr = {
    id: `ADR-${String(db.addresses.length + 1).padStart(3, '0')}`,
    userId: 'USR-001',
    label: body.label || 'Alamat Baru',
    recipient: body.recipient || 'Ayu Pratiwi',
    phone: body.phone || '0812-3456-7890',
    province: body.province || 'DKI Jakarta',
    city: body.city || 'Jakarta Selatan',
    district: body.district || 'Kebayoran Baru',
    street: body.street || 'Jl. Baru No. 10',
    postalCode: body.postalCode || '12120',
    note: body.note || '',
    isPrimary: Boolean(body.isPrimary)
  };
  if (newAddr.isPrimary) {
    db.addresses.forEach((a) => (a.isPrimary = false));
  }
  db.addresses.push(newAddr);
  writeDb(db);
  return NextResponse.json({ address: newAddr }, { status: 201 });
}

export async function PATCH(req) {
  const { id, ...rest } = await req.json();
  const db = readDb();
  if (rest.isPrimary) {
    db.addresses.forEach((a) => (a.isPrimary = false));
  }
  const idx = db.addresses.findIndex((a) => a.id === id);
  if (idx < 0) return NextResponse.json({ error: 'Alamat tidak ditemukan' }, { status: 404 });
  db.addresses[idx] = { ...db.addresses[idx], ...rest };
  writeDb(db);
  return NextResponse.json({ address: db.addresses[idx] });
}
