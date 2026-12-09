import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ok } from '@/lib/http';

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, ['internal'], ['gudang']);
  if (errorResponse) return errorResponse;

  const couriers = await prisma.user.findMany({
    where: { role: 'kurir' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      _count: {
        select: {
          courierOrders: {
            where: { status: { in: ['Menunggu Pickup', 'Dalam Pengiriman'] } }
          }
        }
      }
    },
    orderBy: { name: 'asc' }
  });

  return ok({
    couriers: couriers.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      activeTasks: c._count.courierOrders
    }))
  });
}
