import crypto from 'node:crypto';
import prisma from './db';

export const SHIPPING_RATES = {
  'MESGo Express': 18000,
  Reguler: 14000,
  'Same Day': 35000
};

export function formatTimeStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${pad(date.getDate())} ${months[date.getMonth()]} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function generateOrderId(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TK-${yy}${mm}${dd}-${suffix}`;
}

export function generateTrackingNumber() {
  return `MSX-${crypto.randomInt(100000, 999999)}`;
}

export function generatePickupOtp() {
  return String(crypto.randomInt(100000, 999999));
}

export function generateVaNumber(paymentMethod = '') {
  const prefix = paymentMethod.includes('BCA')
    ? '8801'
    : paymentMethod.includes('Mandiri')
      ? '8902'
      : paymentMethod.includes('QRIS')
        ? '9000'
        : '8800';
  const body = String(crypto.randomInt(10000000, 99999999)) + String(crypto.randomInt(1000, 9999));
  return `${prefix}${body}`;
}

export function getShippingCost(courier) {
  return SHIPPING_RATES[courier] ?? SHIPPING_RATES['MESGo Express'];
}

export function calculateVoucherDiscount(voucher, subtotal, shippingCost) {
  if (!voucher || !voucher.active) return 0;
  const now = new Date();
  if (voucher.startsAt && now < new Date(voucher.startsAt)) return 0;
  if (voucher.expiresAt && now > new Date(voucher.expiresAt)) return 0;
  if (voucher.used >= voucher.quota) return 0;
  if (subtotal < voucher.minSpend) return 0;

  if (voucher.type === 'percent') {
    const raw = Math.round((subtotal * voucher.value) / 100);
    return Math.min(raw, 250000, subtotal);
  }
  if (voucher.type === 'shipping') {
    return Math.min(shippingCost, voucher.value);
  }
  return Math.min(subtotal, voucher.value);
}

export async function recomputeProductRating(tx, productId) {
  const stats = await tx.review.aggregate({
    where: { productId },
    _count: { id: true },
    _avg: { rating: true }
  });
  const count = stats._count.id || 0;
  const avg = count > 0 ? Math.round((stats._avg.rating || 0) * 10) / 10 : 0;

  await tx.product.update({
    where: { id: productId },
    data: { rating: avg, reviewsCount: count }
  });
}

export async function cancelExpiredUnpaidOrders() {
  const now = new Date();
  const expired = await prisma.order.findMany({
    where: {
      status: 'Menunggu bayar',
      expiresAt: { lt: now }
    },
    include: { items: true }
  });

  if (expired.length === 0) return 0;

  let cancelledCount = 0;
  for (const ord of expired) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: ord.id, status: 'Menunggu bayar' },
        data: {
          status: 'Dibatalkan',
          paymentStatus: 'Dibatalkan',
          timeline: [
            ...(Array.isArray(ord.timeline) ? ord.timeline : []),
            {
              time: formatTimeStamp(now),
              label: 'Dibatalkan otomatis (melewati batas bayar 24 jam)',
              actor: 'system'
            }
          ]
        }
      });

      if (updated.count !== 1) return;
      cancelledCount += 1;

      for (const item of ord.items) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (!prod) continue;
        const nextStock = prod.stock + item.qty;
        await tx.product.update({
          where: { id: prod.id },
          data: {
            stock: nextStock,
            sold: Math.max(0, prod.sold - item.qty),
            status: nextStock > 5 ? 'Aktif' : nextStock > 0 ? 'Stok Menipis' : 'Habis'
          }
        });
        await tx.stockMovement.create({
          data: {
            productId: prod.id,
            orderId: ord.id,
            delta: item.qty,
            previousStock: prod.stock,
            newStock: nextStock,
            reason: 'auto_cancel_restore',
            note: `Auto-cancel pesanan kadaluarsa ${ord.id}`
          }
        });
      }

      if (ord.voucherCode) {
        await tx.voucher.updateMany({
          where: { code: ord.voucherCode, used: { gt: 0 } },
          data: { used: { decrement: 1 } }
        });
      }

      await tx.payment.updateMany({
        where: { orderId: ord.id, status: { in: ['pending', 'uploaded'] } },
        data: { status: 'expired' }
      });
    });
  }

  return cancelledCount;
}

export function serializeOrder(order, viewer = null) {
  if (!order) return null;
  const latestPayment = Array.isArray(order.payments) && order.payments.length > 0 ? order.payments[0] : null;
  const canSeePickupOtp =
    viewer &&
    (viewer.role === 'penjual' ||
      (viewer.role === 'internal' && ['gudang', 'cs'].includes(viewer.division)) ||
      (viewer.role === 'kurir' && Boolean(order.pickedUpAt)));

  return {
    id: order.id,
    userId: order.userId,
    sellerId: order.sellerId,
    assignedCourierId: order.assignedCourierId || null,
    buyerName: order.buyer?.name || '',
    sellerName: order.seller?.storeName || order.seller?.name || '',
    courierName: order.assignedCourier?.name || null,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    vaNumber: order.vaNumber,
    courier: order.courier,
    trackingNumber: order.trackingNumber,
    pickupOtp: canSeePickupOtp ? order.pickupOtp : undefined,
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    discount: order.discount,
    total: order.total,
    voucherCode: order.voucherCode,
    address: order.addressSnapshot,
    timeline: Array.isArray(order.timeline) ? order.timeline : [],
    items: (order.items || []).map((it) => ({
      id: it.id,
      productId: it.productId,
      name: it.name,
      variant: it.variant,
      qty: it.qty,
      unitPrice: it.unitPrice,
      image: it.image
    })),
    payment: latestPayment
      ? {
          id: latestPayment.id,
          method: latestPayment.method,
          amount: latestPayment.amount,
          status: latestPayment.status,
          vaNumber: latestPayment.vaNumber,
          proofUrl: latestPayment.proofUrl,
          senderName: latestPayment.senderName,
          senderBank: latestPayment.senderBank,
          rejectionReason: latestPayment.rejectionReason,
          paidAt: latestPayment.paidAt,
          createdAt: latestPayment.createdAt
        }
      : null,
    pod: order.pod || null,
    reviews: order.reviews || [],
    complaints: order.complaints || [],
    expiresAt: order.expiresAt,
    paidAt: order.paidAt,
    readyAt: order.readyAt,
    pickedUpAt: order.pickedUpAt,
    deliveredAt: order.deliveredAt,
    createdAt: order.createdAt
  };
}
