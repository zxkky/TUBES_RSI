import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ok } from '@/lib/http';

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, ['internal']);
  if (errorResponse) return errorResponse;

  const [
    paidAgg,
    totalOrdersCount,
    completedOrdersCount,
    pendingPaymentCount,
    pendingVerificationCount,
    openComplaintsCount,
    totalUsersCount,
    totalBuyersCount,
    totalProductsCount,
    lowStockProducts,
    vouchers,
    monthlyRows,
    dailyRows,
    userGrowthRows,
    bestSellerRows
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { notIn: ['Menunggu bayar', 'Dibatalkan'] } },
      _sum: { total: true },
      _count: { id: true }
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'Selesai' } }),
    prisma.order.count({ where: { status: 'Menunggu bayar' } }),
    prisma.payment.count({ where: { status: 'uploaded' } }),
    prisma.complaint.count({ where: { status: { in: ['Menunggu Review', 'Investigasi'] } } }),
    prisma.user.count(),
    prisma.user.count({ where: { role: 'pembeli' } }),
    prisma.product.count(),
    prisma.product.findMany({
      where: { stock: { lte: 5 } },
      select: { id: true, name: true, sku: true, stock: true, status: true },
      orderBy: { stock: 'asc' }
    }),
    prisma.voucher.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.$queryRaw`
      SELECT DATE_FORMAT(created_at, '%Y-%m') AS ym,
             DATE_FORMAT(created_at, '%b') AS label,
             COALESCE(SUM(total), 0) AS revenue,
             COUNT(*) AS orders
      FROM orders
      WHERE status NOT IN ('Menunggu bayar', 'Dibatalkan')
      GROUP BY ym, label
      ORDER BY ym ASC
    `,
    prisma.$queryRaw`
      SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS dayKey,
             DATE_FORMAT(created_at, '%d %b') AS label,
             COUNT(*) AS txCount,
             COALESCE(SUM(total), 0) AS revenue
      FROM orders
      GROUP BY dayKey, label
      ORDER BY dayKey DESC
      LIMIT 7
    `,
    prisma.$queryRaw`
      SELECT DATE_FORMAT(joined_at, '%Y-%m') AS ym,
             DATE_FORMAT(joined_at, '%b') AS label,
             COUNT(*) AS joinedCount
      FROM users
      GROUP BY ym, label
      ORDER BY ym ASC
    `,
    prisma.$queryRaw`
      SELECT oi.product_id AS productId,
             p.name AS name,
             p.category AS category,
             p.stock AS stock,
             p.rating AS rating,
             COALESCE(SUM(oi.qty), 0) AS totalQty,
             COALESCE(SUM(oi.qty * oi.unit_price), 0) AS totalSales
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      JOIN products p ON p.id = oi.product_id
      WHERE o.status NOT IN ('Dibatalkan')
      GROUP BY oi.product_id, p.name, p.category, p.stock, p.rating
      ORDER BY totalQty DESC, totalSales DESC
      LIMIT 5
    `
  ]);

  const paidOrders = Number(paidAgg._count.id || 0);
  const totalRevenue = Number(paidAgg._sum.total || 0);
  const conversionRate =
    totalOrdersCount > 0 ? Math.round((completedOrdersCount / totalOrdersCount) * 1000) / 10 : 0;

  let cumulativeUsers = 0;
  const userGrowth = userGrowthRows.map((row) => {
    const added = Number(row.joinedCount || 0);
    cumulativeUsers += added;
    return {
      month: row.label,
      ym: row.ym,
      added,
      total: cumulativeUsers
    };
  });

  const monthlyRevenue = monthlyRows.map((row) => ({
    month: row.label,
    ym: row.ym,
    revenue: Number(row.revenue || 0),
    orders: Number(row.orders || 0)
  }));

  const dailyTransactions = [...dailyRows].reverse().map((row) => ({
    day: row.label,
    dayKey: row.dayKey,
    count: Number(row.txCount || 0),
    revenue: Number(row.revenue || 0)
  }));

  const bestSellers = bestSellerRows.map((row) => ({
    id: row.productId,
    name: row.name,
    category: row.category,
    stock: Number(row.stock || 0),
    rating: Number(row.rating || 0),
    sold: Number(row.totalQty || 0),
    revenue: Number(row.totalSales || 0)
  }));

  return ok({
    summary: {
      totalRevenue,
      totalOrders: totalOrdersCount,
      paidOrders,
      completedOrders: completedOrdersCount,
      pendingPaymentOrders: pendingPaymentCount,
      pendingVerifications: pendingVerificationCount,
      openComplaints: openComplaintsCount,
      totalUsers: totalUsersCount,
      totalBuyers: totalBuyersCount,
      totalProducts: totalProductsCount,
      lowStockCount: lowStockProducts.length,
      conversionRate,
      generatedAt: new Date().toISOString()
    },
    monthlyRevenue,
    dailyTransactions,
    userGrowth,
    bestSellers,
    lowStockProducts,
    vouchers
  });
}
