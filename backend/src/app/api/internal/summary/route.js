import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  const totalRevenue = 186000000 + db.orders.reduce((s, o) => s + (o.status === 'Selesai' ? o.total : 0), 0);
  const lowStock = db.products.filter((p) => p.stock <= p.restockThreshold);

  return NextResponse.json({
    kpis: {
      revenueSep: 186000000,
      liveTotalRevenue: totalRevenue,
      transactions: 600 + db.orders.length,
      users: 2400 + db.users.length,
      avgOrder: 310000,
      lowStockCount: lowStock.length,
      holdingBalance: 21000000,
      payoutDone: 150000000,
      refundDone: 3000000
    },
    monthlyRevenue: [
      { m: 'Jan', v: 96 },
      { m: 'Feb', v: 108 },
      { m: 'Mar', v: 118 },
      { m: 'Apr', v: 124 },
      { m: 'Mei', v: 138 },
      { m: 'Jun', v: 146 },
      { m: 'Jul', v: 150 },
      { m: 'Agu', v: 172 },
      { m: 'Sep', v: 186 }
    ],
    categories: [
      { name: 'Audio', units: 60, revenue: 77940000, share: '41,90%' },
      { name: 'Gadget', units: 18, revenue: 63000000, share: '33,87%' },
      { name: 'Rumah Tangga', units: 360, revenue: 32040000, share: '17,23%' },
      { name: 'Lainnya', units: 162, revenue: 13020000, share: '7,00%' }
    ],
    lowStock,
    roles: [
      { name: 'Pembeli (Customer)', scope: 'Katalog, keranjang, checkout, lacak pesanan, live chat, komplain', status: 'Aktif' },
      { name: 'Penjual (Seller / Official Store)', scope: 'Kelola produk, diskusi produk, pesanan masuk, performa toko', status: 'Aktif' },
      { name: 'Divisi Marketing & Pemasaran', scope: 'Kelola voucher promo (HEMAT50, ONGKIR18, AUDIO10) & banner', status: 'Aktif' },
      { name: 'Divisi Gudang / Inventory', scope: 'Kelola stok SKU, kategori produk, dan restock alert', status: 'Aktif' },
      { name: 'Divisi Keuangan / Financial', scope: 'Rekonsiliasi transaksi, holding balance, payout, dan refund', status: 'Aktif' },
      { name: 'Customer Service (CS)', scope: 'Inbox live support, verifikasi bukti foto/video unboxing & tiket retur', status: 'Aktif' },
      { name: 'Kurir Pengiriman', scope: 'Pembaruan resi & status pengiriman (JNE REG, J&T, SiCepat BEST)', status: 'Aktif' }
    ]
  });
}
