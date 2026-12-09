import crypto from 'node:crypto';
import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import { formatTimeStamp } from '@/lib/orderHelpers';

const RETURN_WINDOW_DAYS = 7;

const createComplaintSchema = z.object({
  orderId: z.string().min(1),
  category: z.string().trim().min(3, 'Pilih kategori kendala.').max(80),
  description: z.string().trim().min(10, 'Jelaskan kronologi keluhan minimal 10 karakter.').max(1500),
  evidenceUrl: z.string().trim().max(500).optional().nullable()
});

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli', 'penjual', 'internal'], ['cs']);
  if (errorResponse) return errorResponse;

  const where = {};
  if (user.role === 'pembeli') {
    where.userId = user.id;
  } else if (user.role === 'penjual') {
    where.order = { sellerId: user.id };
  }

  const complaints = await prisma.complaint.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      order: { select: { id: true, total: true, status: true, sellerId: true, deliveredAt: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  return ok({
    complaints: complaints.map((c) => ({
      ...c,
      buyerName: c.user?.name || 'Pembeli'
    }))
  });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, createComplaintSchema);
  if (bodyError) return bodyError;

  const order = await prisma.order.findUnique({ where: { id: data.orderId } });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.userId !== user.id) return fail('Pesanan ini bukan milik Anda.', 'FORBIDDEN', 403);

  try {
    assertTransition(order, 'Komplain', 'pembeli');
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }

  const referenceDate = order.deliveredAt || order.updatedAt;
  const ageDays = (Date.now() - new Date(referenceDate).getTime()) / (1000 * 3600 * 24);
  if (ageDays > RETURN_WINDOW_DAYS) {
    return fail(
      `Batas waktu pengajuan komplain (${RETURN_WINDOW_DAYS} hari setelah diterima) telah terlewati.`,
      'RETURN_WINDOW_EXPIRED',
      400
    );
  }

  const complaintId = `CMP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const now = new Date();

  const created = await prisma.$transaction(async (tx) => {
    const cmp = await tx.complaint.create({
      data: {
        id: complaintId,
        orderId: order.id,
        userId: user.id,
        category: data.category,
        description: data.description,
        evidenceUrl: data.evidenceUrl || null,
        status: 'Menunggu Review'
      },
      include: {
        user: { select: { id: true, name: true } }
      }
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: 'Komplain',
        timeline: [
          ...(Array.isArray(order.timeline) ? order.timeline : []),
          {
            time: formatTimeStamp(now),
            label: `Pembeli mengajukan komplain (${data.category})`,
            actor: 'pembeli'
          }
        ]
      }
    });

    return cmp;
  });

  return ok(
    {
      complaint: {
        ...created,
        buyerName: created.user?.name || user.name
      }
    },
    201
  );
}
