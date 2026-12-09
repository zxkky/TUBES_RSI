import prisma from '@/lib/db';
import { fail, ok } from '@/lib/http';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok({
      ok: true,
      database: 'mysql',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return fail('Database MySQL tidak dapat dijangkau.', 'DB_UNAVAILABLE', 503, {
      detail: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}
