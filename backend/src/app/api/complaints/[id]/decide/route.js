import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import { formatTimeStamp } from '@/lib/orderHelpers';

const decideSchema = z.object({
  decision: z.enum(['retur', 'refund', 'tolak']),
  note: z.string().trim().min(5, 'Catatan keputusan CS minimal 5 karakter.').max(500)
});

export async function POST(req, context) {
  const { user, errorResponse } = await requireAuth(req, ['internal'], ['cs']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, decideSchema);
  if (bodyError) return bodyError;

  const { id } = await context.params;
  const complaint = await prisma.complaint.findUnique({
    where: { id },
    include: { order: true }
  });
  if (!complaint) return fail('Data komplain tidak ditemukan.', 'NOT_FOUND', 404);

  if (['Disetujui (Retur)', 'Ditolak', 'Selesai'].includes(complaint.status)) {
    return fail('Komplain ini sudah pernah diputuskan.', 'ALREADY_DECIDED', 409);
  }

  const nextStatus = data.decision === 'tolak' ? 'Ditolak' : 'Disetujui (Retur)';
  const now = new Date();
  const labelMap = {
    retur: 'Retur Disetujui',
    refund: 'Refund Disetujui',
    tolak: 'Komplain Ditolak'
  };

  const updated = await prisma.$transaction(async (tx) => {
    const cmp = await tx.complaint.update({
      where: { id: complaint.id },
      data: {
        status: nextStatus,
        decision: data.decision,
        decisionNote: data.note,
        decidedById: user.id,
        decidedAt: now
      },
      include: {
        user: { select: { id: true, name: true } }
      }
    });

    if (complaint.order) {
      await tx.order.update({
        where: { id: complaint.order.id },
        data: {
          status: 'Selesai',
          timeline: [
            ...(Array.isArray(complaint.order.timeline) ? complaint.order.timeline : []),
            {
              time: formatTimeStamp(now),
              label: `Keputusan CS (${user.name}): ${labelMap[data.decision]} — ${data.note}`,
              actor: 'cs'
            }
          ]
        }
      });
    }

    return cmp;
  });

  return ok({
    complaint: {
      ...updated,
      buyerName: updated.user?.name || 'Pembeli'
    }
  });
}
