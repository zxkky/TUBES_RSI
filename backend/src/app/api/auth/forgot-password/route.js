import crypto from 'node:crypto';
import { z } from 'zod';
import prisma from '@/lib/db';
import { fail, getClientIp, ok, parseBody } from '@/lib/http';
import { checkRateLimit } from '@/lib/rateLimit';

const forgotSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.')
});

export async function POST(req) {
  const { data, errorResponse } = await parseBody(req, forgotSchema);
  if (errorResponse) return errorResponse;

  const email = data.email.toLowerCase();
  const rl = checkRateLimit({
    scope: 'forgot-password',
    key: `${getClientIp(req)}:${email}`,
    limit: 5,
    windowMs: 5 * 60_000
  });
  if (!rl.allowed) {
    return fail(`Terlalu banyak permintaan reset. Tunggu ${rl.retryAfterSec} detik.`, 'RATE_LIMITED', 429);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60_000);

    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt
      }
    });

    console.info(
      `[MESGo PasswordReset] Email: ${user.email} | Token (berlaku 30 menit): ${rawToken}`
    );
  }

  return ok({
    ok: true,
    message: 'Jika email terdaftar, token reset password telah dibuat (cek log console server).'
  });
}
