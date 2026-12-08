import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    users: db.users.map(({ password: _p, ...u }) => u)
  });
}

export async function POST(req) {
  const body = await req.json();
  const { action, email, password, name, partner } = body;
  const db = readDb();

  if (action === 'register') {
    if (!email || !name) {
      return NextResponse.json({ error: 'Nama dan email wajib diisi.' }, { status: 400 });
    }
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 409 });
    }
    const newUser = {
      id: `USR-${String(db.users.length + 1).padStart(3, '0')}`,
      name,
      email,
      password: password || 'password123',
      phone: '0812-0000-0000',
      role: 'pembeli',
      twoFactor: false,
      joined: 'Des 2026'
    };
    db.users.push(newUser);
    writeDb(db);
    const { password: _p, ...safeUser } = newUser;
    return NextResponse.json({ user: safeUser }, { status: 201 });
  }

  if (action === 'reset-password') {
    return NextResponse.json({ ok: true, message: 'Kata sandi berhasil diperbarui.' });
  }

  // Login (supports email or courier ID)
  const found = db.users.find(
    (u) =>
      u.email.toLowerCase() === String(email || '').toLowerCase() ||
      u.id.toLowerCase() === String(email || '').toLowerCase()
  );
  if (!found) {
    // Allow quick demo login if user uses default role email
    return NextResponse.json({ error: 'Akun tidak ditemukan. Gunakan ayu.pratiwi@example.com atau kurir.sicepat@mesgo.id.' }, { status: 401 });
  }
  const { password: _p, ...safeUser } = found;
  if (partner && safeUser.role === 'kurir') {
    safeUser.partner = partner;
  }
  return NextResponse.json({ user: safeUser });
}

export async function PATCH(req) {
  const body = await req.json();
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === body.id);
  if (idx < 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  db.users[idx] = { ...db.users[idx], ...body };
  writeDb(db);
  const { password: _p, ...safeUser } = db.users[idx];
  return NextResponse.json({ user: safeUser });
}
