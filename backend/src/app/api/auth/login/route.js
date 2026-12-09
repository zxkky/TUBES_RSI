import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '@/lib/db';
import { attachSessionCookie, signSessionToken } from '@/lib/auth';
import { fail, getClientIp, ok, parseBody, safeUser } from '@/lib/http';
import { checkRateLimit, clearRateLimit } from '@/lib/rateLimit';

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.')
});

const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8u1q7Y7fQxR1b6d9G0kH6Y9pQe4Z5K';

export async function POST(req) {
  const { data, errorResponse } = await parseBody(req, loginSchema);
  if (errorResponse) return errorResponse;

  const email = data.email.toLowerCase();
  const ip = getClientIp(req);
  const limitKey = `${ip}:${email}`;
  const rl = checkRateLimit({ scope: 'login', key: limitKey, limit: 5, windowMs: 60_000 });
  if (!rl.allowed) {
    const res = fail(
      `Terlalu banyak percobaan masuk. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      'RATE_LIMITED',
      429
    );
    res.headers.set('Retry-After', String(rl.retryAfterSec));
    return res;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const hashToCheck = user ? user.passwordHash : DUMMY_HASH;
  const passwordValid = await bcrypt.compare(data.password, hashToCheck);

  if (!user || !passwordValid) {
    return fail('Email atau password salah.', 'INVALID_CREDENTIALS', 401);
  }

  clearRateLimit('login', limitKey);
  const token = await signSessionToken(user);
  const res = ok({ user: safeUser(user) });
  return attachSessionCookie(res, token);
}
