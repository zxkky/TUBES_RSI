import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '@/lib/db';
import { attachSessionCookie, signSessionToken } from '@/lib/auth';
import { fail, ok, parseBody, safeUser } from '@/lib/http';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100),
  email: z.string().trim().email('Format email tidak valid.'),
  phone: z.string().trim().max(30).optional().default(''),
  password: z.string().min(8, 'Password minimal 8 karakter.').max(100)
});

export async function POST(req) {
  const { data, errorResponse } = await parseBody(req, registerSchema);
  if (errorResponse) return errorResponse;

  const email = data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail('Email sudah terdaftar. Silakan masuk atau gunakan email lain.', 'EMAIL_EXISTS', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const id = `USR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const created = await prisma.user.create({
    data: {
      id,
      name: data.name,
      email,
      passwordHash,
      role: 'pembeli',
      division: null,
      phone: data.phone || ''
    }
  });

  const token = await signSessionToken(created);
  const res = ok({ user: safeUser(created) }, 201);
  return attachSessionCookie(res, token);
}
