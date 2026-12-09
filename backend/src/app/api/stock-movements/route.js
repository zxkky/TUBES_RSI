import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ok } from '@/lib/http';

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, ['internal', 'penjual'], ['gudang']);
  if (errorResponse) return errorResponse;

  const where = user.role === 'penjual' ? { product: { sellerId: user.id } } : {};

  const movements = await prisma.stockMovement.findMany({
    where,
    include: {
      product: { select: { id: true, name: true, sku: true, stock: true } },
      actor: { select: { id: true, name: true, role: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  });

  return ok({ movements });
}
