import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ok, parseBody, safeUser } from '@/lib/http';

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100).optional(),
    phone: z.string().trim().max(30).optional()
  })
  .strict();

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;
  return ok({ user });
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, updateProfileSchema);
  if (bodyError) return bodyError;

  const updateFields = {};
  if (data.name !== undefined) updateFields.name = data.name;
  if (data.phone !== undefined) updateFields.phone = data.phone;

  const updated =
    Object.keys(updateFields).length > 0
      ? await prisma.user.update({
          where: { id: user.id },
          data: updateFields
        })
      : await prisma.user.findUnique({ where: { id: user.id } });

  return ok({ user: safeUser(updated) });
}
