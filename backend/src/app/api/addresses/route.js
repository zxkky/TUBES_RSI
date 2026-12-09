import crypto from 'node:crypto';
import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';

const createAddressSchema = z.object({
  label: z.string().trim().min(2).max(60),
  recipient: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  address: z.string().trim().min(8).max(400),
  city: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(15).optional().default(''),
  isPrimary: z.boolean().optional().default(false)
});

const patchAddressSchema = z.object({
  id: z.string().min(1),
  isPrimary: z.boolean().optional(),
  label: z.string().trim().min(2).max(60).optional(),
  recipient: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  address: z.string().trim().min(8).max(400).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  postalCode: z.string().trim().max(15).optional()
});

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }]
  });
  return ok({ addresses });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, createAddressSchema);
  if (bodyError) return bodyError;

  const count = await prisma.address.count({ where: { userId: user.id } });
  const makePrimary = data.isPrimary || count === 0;
  const id = `ADR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  await prisma.$transaction(async (tx) => {
    if (makePrimary) {
      await tx.address.updateMany({
        where: { userId: user.id },
        data: { isPrimary: false }
      });
    }
    await tx.address.create({
      data: {
        id,
        userId: user.id,
        label: data.label,
        recipient: data.recipient,
        phone: data.phone,
        address: data.address,
        city: data.city,
        postalCode: data.postalCode,
        isPrimary: makePrimary
      }
    });
  });

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }]
  });
  return ok({ addresses }, 201);
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, patchAddressSchema);
  if (bodyError) return bodyError;

  const existing = await prisma.address.findFirst({
    where: { id: data.id, userId: user.id }
  });
  if (!existing) {
    return fail('Alamat tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const { id, ...fields } = data;
  await prisma.$transaction(async (tx) => {
    if (fields.isPrimary) {
      await tx.address.updateMany({
        where: { userId: user.id },
        data: { isPrimary: false }
      });
    }
    await tx.address.update({
      where: { id },
      data: fields
    });
  });

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }]
  });
  return ok({ addresses });
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return fail('Parameter id alamat diperlukan.', 'MISSING_ID', 400);

  const existing = await prisma.address.findFirst({ where: { id, userId: user.id } });
  if (!existing) return fail('Alamat tidak ditemukan.', 'NOT_FOUND', 404);

  await prisma.$transaction(async (tx) => {
    await tx.address.delete({ where: { id } });
    if (existing.isPrimary) {
      const next = await tx.address.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' }
      });
      if (next) {
        await tx.address.update({ where: { id: next.id }, data: { isPrimary: true } });
      }
    }
  });

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }]
  });
  return ok({ addresses });
}
