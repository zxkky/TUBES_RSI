import { z } from 'zod';
import prisma from '@/lib/db';
import { getSessionUser, requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { calculateVoucherDiscount, getShippingCost } from '@/lib/orderHelpers';

const createVoucherSchema = z.object({
  code: z.string().trim().min(3).max(24).regex(/^[A-Za-z0-9_-]+$/, 'Kode hanya boleh huruf, angka, - dan _.'),
  title: z.string().trim().min(3).max(120),
  type: z.enum(['percent', 'flat', 'shipping']),
  value: z.number().int().min(1),
  minSpend: z.number().int().min(0).optional().default(0),
  quota: z.number().int().min(1).max(100000).optional().default(100),
  active: z.boolean().optional().default(true),
  expiresAt: z.string().datetime().optional().nullable()
});

const patchVoucherSchema = z.object({
  code: z.string().trim().min(1),
  title: z.string().trim().min(3).max(120).optional(),
  active: z.boolean().optional(),
  quota: z.number().int().min(1).max(100000).optional(),
  value: z.number().int().min(1).optional(),
  minSpend: z.number().int().min(0).optional()
});

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const validateCode = searchParams.get('validate');
  const subtotalParam = Number(searchParams.get('subtotal') || 0);
  const courierParam = searchParams.get('courier') || 'MESGo Express';

  if (validateCode) {
    const code = validateCode.trim().toUpperCase();
    const voucher = await prisma.voucher.findUnique({ where: { code } });
    if (!voucher || !voucher.active) {
      return fail('Kode voucher tidak ditemukan atau tidak aktif.', 'INVALID_VOUCHER', 400);
    }
    const now = new Date();
    if (voucher.expiresAt && now > new Date(voucher.expiresAt)) {
      return fail('Voucher sudah kedaluwarsa.', 'VOUCHER_EXPIRED', 400);
    }
    if (voucher.used >= voucher.quota) {
      return fail('Kuota voucher sudah habis.', 'VOUCHER_EXHAUSTED', 400);
    }
    if (subtotalParam < voucher.minSpend) {
      return fail(
        `Minimal belanja untuk voucher ${voucher.code} adalah Rp ${voucher.minSpend.toLocaleString('id-ID')}.`,
        'VOUCHER_MIN_SPEND',
        400
      );
    }
    const shippingCost = getShippingCost(courierParam);
    const discount = calculateVoucherDiscount(voucher, subtotalParam, shippingCost);
    return ok({ valid: true, voucher, discount, shippingCost });
  }

  const viewer = await getSessionUser(req);
  const isMarketing = viewer?.role === 'internal' && viewer?.division === 'marketing';

  const now = new Date();
  const vouchers = await prisma.voucher.findMany({
    where: isMarketing
      ? undefined
      : {
          active: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
        },
    orderBy: { createdAt: 'desc' }
  });

  const list = isMarketing ? vouchers : vouchers.filter((v) => v.used < v.quota);
  return ok({ vouchers: list });
}

export async function POST(req) {
  const { errorResponse } = await requireAuth(req, ['internal'], ['marketing']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, createVoucherSchema);
  if (bodyError) return bodyError;

  const code = data.code.toUpperCase();
  const existing = await prisma.voucher.findUnique({ where: { code } });
  if (existing) {
    return fail(`Kode voucher ${code} sudah ada.`, 'VOUCHER_EXISTS', 409);
  }

  if (data.type === 'percent' && data.value > 90) {
    return fail('Persentase diskon maksimal 90%.', 'VALIDATION_ERROR', 400);
  }

  const created = await prisma.voucher.create({
    data: {
      code,
      title: data.title,
      type: data.type,
      value: data.value,
      minSpend: data.minSpend,
      quota: data.quota,
      active: data.active,
      startsAt: new Date(),
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : new Date(Date.now() + 180 * 86400 * 1000)
    }
  });

  return ok({ voucher: created }, 201);
}

export async function PATCH(req) {
  const { errorResponse } = await requireAuth(req, ['internal'], ['marketing']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, patchVoucherSchema);
  if (bodyError) return bodyError;

  const code = data.code.toUpperCase();
  const existing = await prisma.voucher.findUnique({ where: { code } });
  if (!existing) {
    return fail('Voucher tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const { code: _omit, ...fields } = data;
  const updated = await prisma.voucher.update({
    where: { code },
    data: fields
  });

  return ok({ voucher: updated });
}
