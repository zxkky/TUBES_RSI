import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { assertTransition, OrderTransitionError } from '@/lib/orderFlow';
import { formatTimeStamp, serializeOrder } from '@/lib/orderHelpers';

const UPLOAD_ROOT = path.join(process.cwd(), 'uploads');
const ALLOWED_IMG_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};

const deliverJsonSchema = z.object({
  receiverName: z.string().trim().min(2, 'Nama penerima wajib diisi.').max(100),
  gps: z.string().trim().min(4, 'Koordinat GPS wajib diisi.').max(80),
  photoUrl: z
    .string()
    .trim()
    .refine((v) => v.startsWith('/uploads/') || v.startsWith('http://') || v.startsWith('https://'), {
      message: 'Foto POD harus berupa URL hasil unggahan valid.'
    }),
  note: z.string().trim().max(400).optional().default('')
});

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['kurir']);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return fail('Pesanan tidak ditemukan.', 'NOT_FOUND', 404);
  if (order.assignedCourierId !== user.id) {
    return fail('Pesanan ini tidak ditugaskan kepada Anda.', 'FORBIDDEN', 403);
  }

  try {
    assertTransition(order, 'Selesai', 'kurir');
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }

  const contentType = req.headers.get('content-type') || '';
  let receiverName = '';
  let gps = '';
  let photoUrl = '';
  let note = '';

  if (contentType.includes('multipart/form-data')) {
    let form;
    try {
      form = await req.formData();
    } catch {
      return fail('Form multipart POD tidak valid.', 'INVALID_MULTIPART', 400);
    }

    receiverName = String(form.get('receiverName') || '').trim();
    gps = String(form.get('gps') || '').trim();
    note = String(form.get('note') || '').trim();
    const file = form.get('photo');
    const urlField = String(form.get('photoUrl') || '').trim();

    if (file && typeof file.arrayBuffer === 'function' && file.size > 0) {
      const ext = ALLOWED_IMG_MIME[file.type];
      if (!ext) {
        return fail('Foto POD harus bertipe JPG, PNG, WEBP, atau GIF.', 'INVALID_FILE_TYPE', 400);
      }
      if (file.size > 5 * 1024 * 1024) {
        return fail('Ukuran foto POD maksimal 5 MB.', 'FILE_TOO_LARGE', 400);
      }
      await fs.mkdir(UPLOAD_ROOT, { recursive: true });
      const filename = `pod-${order.id}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      await fs.writeFile(path.join(UPLOAD_ROOT, filename), Buffer.from(await file.arrayBuffer()));
      photoUrl = `/uploads/${filename}`;
    } else if (urlField) {
      photoUrl = urlField;
    }

    const parsed = deliverJsonSchema.safeParse({ receiverName, gps, photoUrl, note });
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message || 'Data POD tidak lengkap.', 'VALIDATION_ERROR', 400);
    }
    ({ receiverName, gps, photoUrl, note } = parsed.data);
  } else {
    let raw;
    try {
      raw = await req.json();
    } catch {
      return fail('Body request POD tidak valid.', 'INVALID_JSON', 400);
    }
    const parsed = deliverJsonSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message || 'Data POD tidak lengkap.', 'VALIDATION_ERROR', 400);
    }
    ({ receiverName, gps, photoUrl, note } = parsed.data);
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    await tx.shipmentPod.upsert({
      where: { orderId: order.id },
      update: {
        courierId: user.id,
        receiverName,
        photoUrl,
        gps,
        note: note || null,
        deliveredAt: now
      },
      create: {
        orderId: order.id,
        courierId: user.id,
        receiverName,
        photoUrl,
        gps,
        note: note || null,
        deliveredAt: now
      }
    });

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: 'Selesai',
        deliveredAt: now,
        timeline: [
          ...(Array.isArray(order.timeline) ? order.timeline : []),
          {
            time: formatTimeStamp(now),
            label: `Paket diterima oleh ${receiverName} (POD & GPS tercatat oleh ${user.name})`,
            actor: 'kurir'
          }
        ]
      },
      include: {
        buyer: { select: { id: true, name: true } },
        seller: { select: { id: true, name: true, storeName: true } },
        assignedCourier: { select: { id: true, name: true } },
        items: true,
        payments: { orderBy: { createdAt: 'desc' } },
        pod: true,
        reviews: true,
        complaints: true
      }
    });
  });

  return ok({ order: serializeOrder(updated, user) });
}
