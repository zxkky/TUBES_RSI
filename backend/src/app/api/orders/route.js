import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';
import {
  calculateVoucherDiscount,
  cancelExpiredUnpaidOrders,
  formatTimeStamp,
  generateOrderId,
  generateVaNumber,
  getShippingCost,
  serializeOrder
} from '@/lib/orderHelpers';

class CheckoutError extends Error {
  constructor(message, code = 'CHECKOUT_ERROR', status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

const checkoutItemSchema = z
  .object({
    productId: z.string().min(1),
    variant: z.string().trim().min(1).max(60).optional().default('Default'),
    qty: z.number().int().min(1).max(99)
  })
  .strict();

const createOrderSchema = z
  .object({
    items: z.array(checkoutItemSchema).min(1, 'Minimal 1 produk wajib dipilih.'),
    addressId: z.string().min(1, 'Alamat pengiriman wajib dipilih.'),
    courier: z.enum(['MESGo Express', 'Reguler', 'Same Day']),
    paymentMethod: z.enum([
      'Virtual Account BCA',
      'Virtual Account Mandiri',
      'QRIS Instan',
      'Transfer Bank Manual'
    ]),
    voucherCode: z.string().trim().max(32).optional().nullable(),
    clearCart: z.boolean().optional().default(true)
  })
  .strict();

const ORDER_INCLUDE = {
  buyer: { select: { id: true, name: true } },
  seller: { select: { id: true, name: true, storeName: true } },
  assignedCourier: { select: { id: true, name: true } },
  items: true,
  payments: { orderBy: { createdAt: 'desc' } },
  pod: true,
  reviews: true,
  complaints: true
};

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli', 'penjual', 'kurir', 'internal']);
  if (errorResponse) return errorResponse;

  if (user.role === 'internal' && !['gudang', 'keuangan', 'cs'].includes(user.division)) {
    return fail(
      'Divisi Anda tidak memiliki akses ke daftar pesanan detail.',
      'FORBIDDEN_DIVISION',
      403
    );
  }

  await cancelExpiredUnpaidOrders();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const scope = searchParams.get('scope');

  const where = {};
  if (user.role === 'pembeli') {
    where.userId = user.id;
  } else if (user.role === 'penjual') {
    where.sellerId = user.id;
  } else if (user.role === 'kurir') {
    where.assignedCourierId = user.id;
  } else if (user.role === 'internal') {
    if (scope === 'gudang' || (!scope && user.division === 'gudang')) {
      where.status = { in: ['Diproses', 'Menunggu Pickup', 'Dalam Pengiriman', 'Selesai'] };
    } else if (scope === 'keuangan' || (!scope && user.division === 'keuangan')) {
      where.status = { not: 'Dibatalkan' };
    }
  }

  if (status && status !== 'Semua') {
    where.status = status;
  }

  const rows = await prisma.order.findMany({
    where,
    include: ORDER_INCLUDE,
    orderBy: { createdAt: 'desc' }
  });

  return ok({
    orders: rows.map((o) => serializeOrder(o, user))
  });
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, ['pembeli']);
  if (errorResponse) return errorResponse;

  const { data, errorResponse: bodyError } = await parseBody(req, createOrderSchema);
  if (bodyError) return bodyError;

  await cancelExpiredUnpaidOrders();

  try {
    const createdOrders = await prisma.$transaction(async (tx) => {
      const address = await tx.address.findFirst({
        where: { id: data.addressId, userId: user.id }
      });
      if (!address) {
        throw new CheckoutError('Alamat pengiriman tidak ditemukan untuk akun Anda.', 'ADDRESS_NOT_FOUND', 404);
      }

      const addressSnapshot = {
        id: address.id,
        label: address.label,
        recipient: address.recipient,
        phone: address.phone,
        address: address.address,
        city: address.city,
        postalCode: address.postalCode
      };

      // Merge identical productId+variant pairs
      const mergedItemsMap = new Map();
      for (const rawItem of data.items) {
        const key = `${rawItem.productId}::${rawItem.variant}`;
        const prev = mergedItemsMap.get(key);
        if (prev) prev.qty += rawItem.qty;
        else mergedItemsMap.set(key, { ...rawItem });
      }
      const mergedItems = Array.from(mergedItemsMap.values());

      // Aggregate requested qty per productId to decrement stock atomically
      const qtyByProduct = new Map();
      for (const item of mergedItems) {
        qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.qty);
      }

      const productMap = new Map();
      for (const [productId, reqQty] of qtyByProduct.entries()) {
        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product || ['Draft', 'Nonaktif'].includes(product.status)) {
          throw new CheckoutError(`Produk ${productId} tidak tersedia.`, 'PRODUCT_UNAVAILABLE', 404);
        }

        const updated = await tx.product.updateMany({
          where: { id: productId, stock: { gte: reqQty } },
          data: {
            stock: { decrement: reqQty },
            sold: { increment: reqQty }
          }
        });
        if (updated.count !== 1) {
          throw new CheckoutError(
            `Stok ${product.name} tidak mencukupi (sisa ${product.stock}, diminta ${reqQty}).`,
            'INSUFFICIENT_STOCK',
            409
          );
        }

        const nextStock = product.stock - reqQty;
        const nextStatus = nextStock <= 0 ? 'Habis' : nextStock <= 5 ? 'Stok Menipis' : 'Aktif';
        await tx.product.update({
          where: { id: productId },
          data: { status: nextStatus }
        });

        productMap.set(productId, { ...product, previousStock: product.stock, newStock: nextStock });
      }

      // Group purchased items per seller
      const sellerGroups = new Map();
      let combinedSubtotal = 0;
      for (const item of mergedItems) {
        const prod = productMap.get(item.productId);
        const lineTotal = prod.price * item.qty;
        combinedSubtotal += lineTotal;

        if (!sellerGroups.has(prod.sellerId)) {
          sellerGroups.set(prod.sellerId, { sellerId: prod.sellerId, items: [], subtotal: 0 });
        }
        const grp = sellerGroups.get(prod.sellerId);
        grp.items.push({
          productId: prod.id,
          name: prod.name,
          variant: item.variant,
          qty: item.qty,
          unitPrice: prod.price,
          image: prod.image
        });
        grp.subtotal += lineTotal;
      }

      const groups = Array.from(sellerGroups.values());
      const shippingPerOrder = getShippingCost(data.courier);
      const totalShipping = shippingPerOrder * groups.length;

      let totalDiscount = 0;
      let appliedVoucherCode = null;
      if (data.voucherCode && data.voucherCode.trim()) {
        const code = data.voucherCode.trim().toUpperCase();
        const voucher = await tx.voucher.findUnique({ where: { code } });
        const now = new Date();
        if (!voucher || !voucher.active) {
          throw new CheckoutError('Voucher tidak valid atau tidak aktif.', 'INVALID_VOUCHER', 400);
        }
        if (voucher.startsAt && now < new Date(voucher.startsAt)) {
          throw new CheckoutError('Periode voucher belum dimulai.', 'VOUCHER_NOT_STARTED', 400);
        }
        if (voucher.expiresAt && now > new Date(voucher.expiresAt)) {
          throw new CheckoutError('Voucher sudah kedaluwarsa.', 'VOUCHER_EXPIRED', 400);
        }
        if (combinedSubtotal < voucher.minSpend) {
          throw new CheckoutError(
            `Minimal belanja voucher ${voucher.code} adalah Rp ${voucher.minSpend.toLocaleString('id-ID')}.`,
            'VOUCHER_MIN_SPEND',
            400
          );
        }
        const voucherLock = await tx.voucher.updateMany({
          where: { code: voucher.code, active: true, used: { lt: voucher.quota } },
          data: { used: { increment: 1 } }
        });
        if (voucherLock.count !== 1) {
          throw new CheckoutError('Kuota voucher sudah habis.', 'VOUCHER_EXHAUSTED', 409);
        }

        totalDiscount = calculateVoucherDiscount(voucher, combinedSubtotal, totalShipping);
        appliedVoucherCode = voucher.code;
      }

      const now = new Date();
      const expiresAt = new Date(now.getTime() + 24 * 3600 * 1000);
      const resultOrders = [];
      let remainingDiscount = totalDiscount;

      for (let i = 0; i < groups.length; i += 1) {
        const grp = groups[i];
        const orderDiscount =
          i === groups.length - 1
            ? remainingDiscount
            : Math.round((totalDiscount * grp.subtotal) / combinedSubtotal);
        remainingDiscount -= orderDiscount;

        const orderTotal = Math.max(0, grp.subtotal + shippingPerOrder - orderDiscount);
        const orderId = generateOrderId(now);
        const vaNumber = generateVaNumber(data.paymentMethod);

        const created = await tx.order.create({
          data: {
            id: orderId,
            userId: user.id,
            sellerId: grp.sellerId,
            status: 'Menunggu bayar',
            paymentStatus: 'Belum Bayar',
            paymentMethod: data.paymentMethod,
            vaNumber,
            courier: data.courier,
            subtotal: grp.subtotal,
            shippingCost: shippingPerOrder,
            discount: orderDiscount,
            total: orderTotal,
            voucherCode: appliedVoucherCode,
            addressSnapshot,
            expiresAt,
            timeline: [
              {
                time: formatTimeStamp(now),
                label: 'Pesanan dibuat, menunggu pembayaran (batas 24 jam)',
                actor: 'pembeli'
              }
            ],
            items: { create: grp.items },
            payments: {
              create: {
                method: data.paymentMethod,
                amount: orderTotal,
                status: 'pending',
                vaNumber
              }
            }
          },
          include: ORDER_INCLUDE
        });

        for (const item of grp.items) {
          const prodInfo = productMap.get(item.productId);
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              actorId: user.id,
              orderId: created.id,
              delta: -item.qty,
              previousStock: prodInfo.previousStock,
              newStock: prodInfo.newStock,
              reason: 'checkout',
              note: `Checkout pesanan ${created.id}`
            }
          });
        }

        resultOrders.push(created);
      }

      if (data.clearCart) {
        for (const item of mergedItems) {
          await tx.cartItem.deleteMany({
            where: {
              userId: user.id,
              productId: item.productId,
              variant: item.variant
            }
          });
        }
      }

      return resultOrders;
    });

    const serialized = createdOrders.map((o) => serializeOrder(o, user));
    return ok({ order: serialized[0], orders: serialized }, 201);
  } catch (err) {
    if (err instanceof CheckoutError) {
      return fail(err.message, err.code, err.status);
    }
    throw err;
  }
}
