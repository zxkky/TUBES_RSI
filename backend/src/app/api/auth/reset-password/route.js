import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '@/lib/db';
import { fail, ok, parseBody } from '@/lib/http';

const resetSchema = z.object({
  token: z.string().trim().min(10, 'Token reset tidak valid.'),
  password: z.string().min(8, 'Password baru minimal 8 karakter.').max(100)
});

export async function POST(req) {
  const { data, errorResponse } = await parseBody(req, resetSchema);
  if (errorResponse) return errorResponse;

  const tokenHash = crypto.createHash('sha256').update(data.token).digest('hex');
  const record = await prisma.passwordReset.findUnique({ where: { tokenHash } });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return fail('Token reset password tidak valid atau sudah kedaluwarsa.', 'INVALID_TOKEN', 400);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash }
    }),
    prisma.passwordReset.update({
      where: { id: record.id },
      data: { usedAt: new Date() }
    })
  ]);

  return ok({ ok: true, message: 'Password berhasil diperbarui. Silakan masuk dengan password baru.' });
}
