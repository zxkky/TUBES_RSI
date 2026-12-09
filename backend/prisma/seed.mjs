import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const users = [
    {
      id: 'USR-001',
      name: 'Ayu Pratiwi',
      email: 'ayu.pratiwi@mesgo.id',
      passwordHash,
      role: 'pembeli',
      division: null,
      phone: '+62 812-3456-7890',
      joinedAt: new Date('2025-04-12T08:00:00Z')
    },
    {
      id: 'USR-004',
      name: 'Raka Pratama',
      email: 'raka.pratama@mesgo.id',
      passwordHash,
      role: 'pembeli',
      division: null,
      phone: '+62 813-7788-9900',
      joinedAt: new Date('2025-05-19T08:00:00Z')
    },
    {
      id: 'USR-002',
      name: 'MESGo Official',
      email: 'seller@mesgo.id',
      passwordHash,
      role: 'penjual',
      division: null,
      phone: '+62 21-5550-1234',
      storeName: 'MESGo Official',
      joinedAt: new Date('2025-04-02T08:00:00Z')
    },
    {
      id: 'USR-005',
      name: 'TechGear Nusantara',
      email: 'seller2@mesgo.id',
      passwordHash,
      role: 'penjual',
      division: null,
      phone: '+62 21-5550-8899',
      storeName: 'TechGear Nusantara',
      joinedAt: new Date('2025-06-10T08:00:00Z')
    },
    {
      id: 'USR-003',
      name: 'Dina Sari',
      email: 'internal@mesgo.id',
      passwordHash,
      role: 'internal',
      division: 'cs',
      phone: '+62 811-2233-4455',
      joinedAt: new Date('2025-04-05T08:00:00Z')
    },
    {
      id: 'USR-INT-MKT',
      name: 'Nadia Putri',
      email: 'marketing@mesgo.id',
      passwordHash,
      role: 'internal',
      division: 'marketing',
      phone: '+62 811-2233-1101',
      joinedAt: new Date('2025-07-04T08:00:00Z')
    },
    {
      id: 'USR-INT-GDG',
      name: 'Bagus Wicaksono',
      email: 'gudang@mesgo.id',
      passwordHash,
      role: 'internal',
      division: 'gudang',
      phone: '+62 811-2233-1102',
      joinedAt: new Date('2025-08-11T08:00:00Z')
    },
    {
      id: 'USR-INT-KEU',
      name: 'Siti Rahmawati',
      email: 'keuangan@mesgo.id',
      passwordHash,
      role: 'internal',
      division: 'keuangan',
      phone: '+62 811-2233-1103',
      joinedAt: new Date('2025-09-01T08:00:00Z')
    },
    {
      id: 'KUR-SCB-0412',
      name: 'Budi Santoso',
      email: 'kurir@mesgo.id',
      passwordHash,
      role: 'kurir',
      division: null,
      phone: '+62 819-0011-2233',
      joinedAt: new Date('2025-08-20T08:00:00Z')
    },
    {
      id: 'KUR-SCB-0418',
      name: 'Andi Wijaya',
      email: 'kurir2@mesgo.id',
      passwordHash,
      role: 'kurir',
      division: null,
      phone: '+62 819-0011-4455',
      joinedAt: new Date('2025-09-14T08:00:00Z')
    }
  ];

  // Reset relational tables in dependency order for idempotent re-seeding
  await prisma.supportMessage.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productDiscussion.deleteMany();
  await prisma.shipmentPod.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.voucher.deleteMany();
  await prisma.address.deleteMany();
  await prisma.passwordReset.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  for (const u of users) {
    await prisma.user.create({ data: u });
  }

  await prisma.address.createMany({
    data: [
      {
        id: 'ADR-001',
        userId: 'USR-001',
        label: 'Rumah Utama',
        recipient: 'Ayu Pratiwi',
        phone: '+62 812-3456-7890',
        address: 'Jl. Kemang Timur No. 45, Bangka, Mampang Prapatan',
        city: 'Jakarta Selatan',
        postalCode: '12730',
        isPrimary: true
      },
      {
        id: 'ADR-002',
        userId: 'USR-001',
        label: 'Kantor SCBD',
        recipient: 'Ayu Pratiwi',
        phone: '+62 812-3456-7890',
        address: 'Sudirman Central Business District Lot 10, Lt. 12',
        city: 'Jakarta Selatan',
        postalCode: '12190',
        isPrimary: false
      },
      {
        id: 'ADR-003',
        userId: 'USR-004',
        label: 'Apartemen Menteng',
        recipient: 'Raka Pratama',
        phone: '+62 813-7788-9900',
        address: 'Jl. Teuku Umar No. 18, Menteng',
        city: 'Jakarta Pusat',
        postalCode: '10350',
        isPrimary: true
      }
    ]
  });

  const products = [
    {
      id: 'PRD-001',
      sellerId: 'USR-002',
      name: 'Earphone Wireless ANC',
      category: 'Audio',
      sku: 'MG-EAR-001',
      price: 549000,
      originalPrice: 699000,
      stock: 42,
      rating: 4.9,
      reviewsCount: 2,
      sold: 148,
      isFlashSale: true,
      badge: 'BARU',
      status: 'Aktif',
      description:
        'Earphone True Wireless dengan Active Noise Cancellation hingga 42dB, daya tahan baterai total 36 jam, Bluetooth 5.3 ultra-stabil, dan casing pengisian USB-C fast charging.',
      specs: [
        ['Driver Audio', '11mm Dynamic Titanium'],
        ['Baterai', '8 jam + 28 jam Casing'],
        ['Konektivitas', 'Bluetooth 5.3 Multi-point'],
        ['Ketahanan Air', 'IPX5 Tahan Keringat'],
        ['Garansi', '12 Bulan Resmi MESGo']
      ],
      colors: ['Putih', 'Hitam'],
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=900&q=80'
      ]
    },
    {
      id: 'PRD-002',
      sellerId: 'USR-002',
      name: 'Smartwatch Series Fit',
      category: 'Wearables',
      sku: 'MG-SWT-002',
      price: 1299000,
      originalPrice: 1499000,
      stock: 26,
      rating: 5.0,
      reviewsCount: 1,
      sold: 96,
      isFlashSale: true,
      badge: 'TERLARIS',
      status: 'Aktif',
      description:
        'Smartwatch layar AMOLED 1.43 inci selalu aktif dengan pemantau detak jantung 24/7, SpO2, 100+ mode olahraga, GPS terintegrasi, dan tahan air 5ATM.',
      specs: [
        ['Layar', '1.43" AMOLED 466x466'],
        ['Baterai', '14 Hari Penggunaan Normal'],
        ['Sensor', 'Heart Rate, SpO2, Sleep'],
        ['Tahan Air', '5ATM Berenang'],
        ['Garansi', '12 Bulan Resmi MESGo']
      ],
      colors: ['Hitam', 'Silver'],
      image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80'
      ]
    },
    {
      id: 'PRD-003',
      sellerId: 'USR-002',
      name: 'Keyboard Mekanik Mini',
      category: 'Periferal',
      sku: 'MG-KBD-003',
      price: 679000,
      originalPrice: 799000,
      stock: 19,
      rating: 4.8,
      reviewsCount: 1,
      sold: 112,
      isFlashSale: true,
      badge: 'BARU',
      status: 'Aktif',
      description:
        'Keyboard mekanik 65% compact hot-swappable dengan switch linear senyap, keycaps PBT double-shot, serta koneksi tri-mode Wireless 2.4GHz, Bluetooth, dan USB-C.',
      specs: [
        ['Layout', '65% Compact (68 Tombol)'],
        ['Switch', 'Pre-lubed Linear Hot-swap'],
        ['Koneksi', 'USB-C / Bluetooth 5.1 / 2.4GHz'],
        ['Baterai', '4000mAh Rechargeable'],
        ['Kompatibilitas', 'Windows, macOS, Linux']
      ],
      colors: ['Abu-abu', 'Putih'],
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80'
      ]
    },
    {
      id: 'PRD-004',
      sellerId: 'USR-002',
      name: 'Speaker Portable Bluetooth',
      category: 'Audio',
      sku: 'MG-SPK-004',
      price: 429000,
      originalPrice: 499000,
      stock: 35,
      rating: 4.7,
      reviewsCount: 0,
      sold: 84,
      isFlashSale: false,
      badge: 'DISKON 14%',
      status: 'Aktif',
      description:
        'Speaker portabel bertenaga 20W dengan radiator bass ganda, fitur stereo pairing TWS, mikrofon built-in untuk panggilan jernih, dan tahan cipratan air IPX6.',
      specs: [
        ['Output Daya', '20W Stereo Dual Radiator'],
        ['Playtime', '16 Jam Non-stop'],
        ['Konektivitas', 'Bluetooth 5.3 + AUX 3.5mm'],
        ['Ketahanan', 'IPX6 Water Resistant'],
        ['Berat', '480 gram']
      ],
      colors: ['Hitam', 'Biru'],
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=80'
      ]
    },
    {
      id: 'PRD-005',
      sellerId: 'USR-002',
      name: 'USB-C Hub 7-in-1 Aluminium',
      category: 'Aksesori',
      sku: 'MG-HUB-005',
      price: 349000,
      originalPrice: 399000,
      stock: 4,
      rating: 4.9,
      reviewsCount: 0,
      sold: 175,
      isFlashSale: false,
      badge: 'STOK MENIPIS',
      status: 'Stok Menipis',
      description:
        'Adapter USB-C 7-in-1 berbahan aluminium presisi: HDMI 4K@60Hz, Power Delivery 100W, 2x USB 3.2 Gen 1, Gigabit LAN, serta pembaca kartu SD & microSD.',
      specs: [
        ['Output Video', 'HDMI 4K @ 60Hz'],
        ['Power Delivery', 'Hingga 100W Pass-through'],
        ['Transfer Data', 'USB 3.2 hingga 5Gbps'],
        ['Material', 'CNC Anodized Aluminium'],
        ['Garansi', '12 Bulan Tukar Baru']
      ],
      colors: ['Space Grey', 'Silver'],
      image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80'
      ]
    },
    {
      id: 'PRD-006',
      sellerId: 'USR-002',
      name: 'Laptop Sleeve Kulit Pro',
      category: 'Aksesori',
      sku: 'MG-SLV-006',
      price: 289000,
      originalPrice: 329000,
      stock: 58,
      rating: 4.8,
      reviewsCount: 0,
      sold: 64,
      isFlashSale: false,
      badge: 'BARU',
      status: 'Aktif',
      description:
        'Pelindung laptop kulit vegan premium 14 inci dengan lapisan interior microfiber lembut, penutup magnetik tersembunyi, dan dudukan lipat ergonomis.',
      specs: [
        ['Ukuran', 'Laptop 13" - 14.2"'],
        ['Material Luar', 'Water-resistant PU Leather'],
        ['Lapisan Dalam', 'Soft Anti-scratch Microfiber'],
        ['Fitur Ekstra', 'Foldable Stand + Cable Pouch'],
        ['Berat', '320 gram']
      ],
      colors: ['Coklat', 'Hitam'],
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80'
      ]
    },
    {
      id: 'PRD-007',
      sellerId: 'USR-005',
      name: 'Power Bank MagSafe 10.000mAh',
      category: 'Aksesori',
      sku: 'TG-PWR-007',
      price: 399000,
      originalPrice: 469000,
      stock: 22,
      rating: 4.9,
      reviewsCount: 0,
      sold: 53,
      isFlashSale: false,
      badge: 'BARU',
      status: 'Aktif',
      description:
        'Power bank magnetik 10.000mAh dengan pengisian nirkabel 15W dan port USB-C PD 20W untuk pengisian cepat perangkat Anda sepanjang hari.',
      specs: [
        ['Kapasitas', '10.000mAh High-Density Li-Po'],
        ['Output Wireless', '15W MagSafe Compatible'],
        ['Output USB-C', '20W Power Delivery'],
        ['Proteksi', 'Overcharge & Thermal Guard'],
        ['Garansi', '12 Bulan TechGear']
      ],
      colors: ['Hitam', 'Abu-abu'],
      image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=900&q=80'
      ]
    }
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
    await prisma.stockMovement.create({
      data: {
        productId: p.id,
        actorId: p.sellerId,
        delta: p.stock,
        previousStock: 0,
        newStock: p.stock,
        reason: 'seed',
        note: 'Stok awal katalog'
      }
    });
  }

  await prisma.voucher.createMany({
    data: [
      {
        code: 'HEMAT50',
        title: 'Diskon 15% hingga Rp 250rb',
        type: 'percent',
        value: 15,
        minSpend: 500000,
        quota: 250,
        used: 3,
        active: true,
        startsAt: new Date('2025-01-01T00:00:00Z'),
        expiresAt: new Date('2027-12-31T23:59:59Z')
      },
      {
        code: 'ONGKIR18',
        title: 'Gratis Ongkir Rp 18.000',
        type: 'shipping',
        value: 18000,
        minSpend: 100000,
        quota: 400,
        used: 4,
        active: true,
        startsAt: new Date('2025-01-01T00:00:00Z'),
        expiresAt: new Date('2027-12-31T23:59:59Z')
      },
      {
        code: 'AUDIO10',
        title: 'Potongan Rp 50.000 Elektronik',
        type: 'flat',
        value: 50000,
        minSpend: 400000,
        quota: 120,
        used: 2,
        active: true,
        startsAt: new Date('2025-01-01T00:00:00Z'),
        expiresAt: new Date('2027-12-31T23:59:59Z')
      }
    ]
  });

  await prisma.cartItem.createMany({
    data: [
      {
        userId: 'USR-001',
        productId: 'PRD-001',
        variant: 'Putih',
        qty: 1,
        selected: true
      },
      {
        userId: 'USR-001',
        productId: 'PRD-003',
        variant: 'Abu-abu',
        qty: 1,
        selected: true
      }
    ]
  });

  await prisma.wishlist.createMany({
    data: [
      { userId: 'USR-001', productId: 'PRD-002' },
      { userId: 'USR-001', productId: 'PRD-005' }
    ]
  });

  const addrAyu = {
    label: 'Rumah Utama',
    recipient: 'Ayu Pratiwi',
    phone: '+62 812-3456-7890',
    address: 'Jl. Kemang Timur No. 45, Bangka, Mampang Prapatan',
    city: 'Jakarta Selatan',
    postalCode: '12730'
  };
  const addrRaka = {
    label: 'Apartemen Menteng',
    recipient: 'Raka Pratama',
    phone: '+62 813-7788-9900',
    address: 'Jl. Teuku Umar No. 18, Menteng',
    city: 'Jakarta Pusat',
    postalCode: '10350'
  };

  const now = new Date();
  const in23Hours = new Date(now.getTime() + 23 * 3600 * 1000);

  const ordersData = [
    {
      id: 'TK-261209-0210',
      userId: 'USR-001',
      sellerId: 'USR-002',
      assignedCourierId: null,
      status: 'Menunggu bayar',
      paymentStatus: 'Menunggu Verifikasi',
      paymentMethod: 'Virtual Account BCA',
      vaNumber: '8801123456789012',
      courier: 'MESGo Express',
      trackingNumber: '',
      pickupOtp: '',
      subtotal: 549000,
      shippingCost: 18000,
      discount: 18000,
      total: 549000,
      voucherCode: 'ONGKIR18',
      addressSnapshot: addrAyu,
      expiresAt: in23Hours,
      createdAt: new Date(now.getTime() - 2 * 3600 * 1000),
      timeline: [
        { time: 'Hari ini 10:15', label: 'Pesanan dibuat oleh pembeli', actor: 'pembeli' },
        { time: 'Hari ini 10:22', label: 'Bukti transfer diunggah pembeli (menunggu verifikasi keuangan)', actor: 'pembeli' }
      ],
      items: [
        {
          productId: 'PRD-001',
          name: 'Earphone Wireless ANC',
          variant: 'Putih',
          qty: 1,
          unitPrice: 549000,
          image: products[0].image
        }
      ],
      payment: {
        method: 'Virtual Account BCA',
        amount: 549000,
        status: 'uploaded',
        vaNumber: '8801123456789012',
        senderName: 'Ayu Pratiwi',
        senderBank: 'BCA',
        proofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80'
      }
    },
    {
      id: 'TK-261208-0209',
      userId: 'USR-001',
      sellerId: 'USR-002',
      assignedCourierId: null,
      status: 'Diproses',
      paymentStatus: 'Lunas',
      paymentMethod: 'QRIS Instan',
      vaNumber: '9000123400001122',
      courier: 'MESGo Express',
      trackingNumber: '',
      pickupOtp: '',
      subtotal: 1299000,
      shippingCost: 18000,
      discount: 194850,
      total: 1122150,
      voucherCode: 'HEMAT50',
      addressSnapshot: addrAyu,
      paidAt: new Date(now.getTime() - 18 * 3600 * 1000),
      createdAt: new Date(now.getTime() - 20 * 3600 * 1000),
      timeline: [
        { time: 'Kemarin 14:10', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: 'Kemarin 14:12', label: 'Pembayaran lunas via QRIS Instan', actor: 'system' },
        { time: 'Kemarin 14:12', label: 'Diteruskan ke penjual untuk dikemas', actor: 'system' }
      ],
      items: [
        {
          productId: 'PRD-002',
          name: 'Smartwatch Series Fit',
          variant: 'Hitam',
          qty: 1,
          unitPrice: 1299000,
          image: products[1].image
        }
      ],
      payment: {
        method: 'QRIS Instan',
        amount: 1122150,
        status: 'verified',
        vaNumber: '9000123400001122',
        externalRef: 'PAY-QRIS-0209',
        paidAt: new Date(now.getTime() - 18 * 3600 * 1000)
      }
    },
    {
      id: 'TK-261208-0208',
      userId: 'USR-004',
      sellerId: 'USR-002',
      assignedCourierId: null,
      status: 'Menunggu Pickup',
      paymentStatus: 'Lunas',
      paymentMethod: 'Virtual Account Mandiri',
      vaNumber: '8902771188220208',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-981208',
      pickupOtp: '619420',
      subtotal: 679000,
      shippingCost: 18000,
      discount: 50000,
      total: 647000,
      voucherCode: 'AUDIO10',
      addressSnapshot: addrRaka,
      paidAt: new Date(now.getTime() - 26 * 3600 * 1000),
      readyAt: new Date(now.getTime() - 22 * 3600 * 1000),
      createdAt: new Date(now.getTime() - 28 * 3600 * 1000),
      timeline: [
        { time: '08 Des 09:10', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: '08 Des 09:18', label: 'Pembayaran diverifikasi', actor: 'keuangan' },
        { time: '08 Des 13:05', label: 'Paket dikemas penjual, siap pickup gudang', actor: 'penjual' }
      ],
      items: [
        {
          productId: 'PRD-003',
          name: 'Keyboard Mekanik Mini',
          variant: 'Abu-abu',
          qty: 1,
          unitPrice: 679000,
          image: products[2].image
        }
      ],
      payment: {
        method: 'Virtual Account Mandiri',
        amount: 647000,
        status: 'verified',
        paidAt: new Date(now.getTime() - 26 * 3600 * 1000)
      }
    },
    {
      id: 'TK-261207-0205',
      userId: 'USR-001',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0412',
      status: 'Menunggu Pickup',
      paymentStatus: 'Lunas',
      paymentMethod: 'Virtual Account BCA',
      vaNumber: '8801998811220205',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-981205',
      pickupOtp: '482910',
      subtotal: 429000,
      shippingCost: 18000,
      discount: 18000,
      total: 429000,
      voucherCode: 'ONGKIR18',
      addressSnapshot: addrAyu,
      paidAt: new Date(now.getTime() - 36 * 3600 * 1000),
      readyAt: new Date(now.getTime() - 30 * 3600 * 1000),
      createdAt: new Date(now.getTime() - 40 * 3600 * 1000),
      timeline: [
        { time: '07 Des 11:00', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: '07 Des 11:12', label: 'Pembayaran terkonfirmasi', actor: 'system' },
        { time: '07 Des 14:20', label: 'Siap serah ke kurir', actor: 'penjual' },
        { time: '07 Des 15:00', label: 'Ditugaskan ke kurir Budi Santoso', actor: 'gudang' }
      ],
      items: [
        {
          productId: 'PRD-004',
          name: 'Speaker Portable Bluetooth',
          variant: 'Hitam',
          qty: 1,
          unitPrice: 429000,
          image: products[3].image
        }
      ],
      payment: {
        method: 'Virtual Account BCA',
        amount: 429000,
        status: 'verified',
        paidAt: new Date(now.getTime() - 36 * 3600 * 1000)
      }
    },
    {
      id: 'TK-261206-0202',
      userId: 'USR-004',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0412',
      status: 'Dalam Pengiriman',
      paymentStatus: 'Lunas',
      paymentMethod: 'QRIS Instan',
      vaNumber: '9000123400000202',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-981202',
      pickupOtp: '772104',
      subtotal: 349000,
      shippingCost: 18000,
      discount: 0,
      total: 367000,
      voucherCode: null,
      addressSnapshot: addrRaka,
      paidAt: new Date(now.getTime() - 60 * 3600 * 1000),
      readyAt: new Date(now.getTime() - 55 * 3600 * 1000),
      pickedUpAt: new Date(now.getTime() - 50 * 3600 * 1000),
      createdAt: new Date(now.getTime() - 64 * 3600 * 1000),
      timeline: [
        { time: '06 Des 09:00', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: '06 Des 09:05', label: 'Pembayaran lunas', actor: 'system' },
        { time: '06 Des 11:30', label: 'Siap pickup penjual', actor: 'penjual' },
        { time: '06 Des 13:15', label: 'Kurir Budi Santoso pickup paket di gudang', actor: 'kurir' }
      ],
      items: [
        {
          productId: 'PRD-005',
          name: 'USB-C Hub 7-in-1 Aluminium',
          variant: 'Space Grey',
          qty: 1,
          unitPrice: 349000,
          image: products[4].image
        }
      ],
      payment: {
        method: 'QRIS Instan',
        amount: 367000,
        status: 'verified',
        paidAt: new Date(now.getTime() - 60 * 3600 * 1000)
      }
    },
    {
      id: 'TK-261204-0198',
      userId: 'USR-001',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0412',
      status: 'Selesai',
      paymentStatus: 'Lunas',
      paymentMethod: 'Virtual Account BCA',
      vaNumber: '8801445566770198',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-981198',
      pickupOtp: '335190',
      subtotal: 1299000,
      shippingCost: 18000,
      discount: 194850,
      total: 1122150,
      voucherCode: 'HEMAT50',
      addressSnapshot: addrAyu,
      paidAt: new Date('2026-11-28T04:10:00Z'),
      readyAt: new Date('2026-11-28T07:00:00Z'),
      pickedUpAt: new Date('2026-11-28T09:15:00Z'),
      deliveredAt: new Date('2026-11-29T06:40:00Z'),
      createdAt: new Date('2026-11-28T04:00:00Z'),
      timeline: [
        { time: '28 Nov 11:00', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: '28 Nov 11:10', label: 'Pembayaran lunas', actor: 'system' },
        { time: '28 Nov 14:00', label: 'Siap serah penjual', actor: 'penjual' },
        { time: '28 Nov 16:15', label: 'Paket diambil kurir Budi Santoso', actor: 'kurir' },
        { time: '29 Nov 13:40', label: 'Diterima langsung oleh Ayu Pratiwi', actor: 'kurir' }
      ],
      items: [
        {
          productId: 'PRD-002',
          name: 'Smartwatch Series Fit',
          variant: 'Hitam',
          qty: 1,
          unitPrice: 1299000,
          image: products[1].image
        }
      ],
      payment: {
        method: 'Virtual Account BCA',
        amount: 1122150,
        status: 'verified',
        paidAt: new Date('2026-11-28T04:10:00Z')
      },
      pod: {
        courierId: 'KUR-SCB-0412',
        receiverName: 'Ayu Pratiwi (Penerima Langsung)',
        photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
        gps: '-6.2615, 106.8106',
        note: 'Paket diserahkan di lobby rumah dalam kondisi segel utuh.',
        deliveredAt: new Date('2026-11-29T06:40:00Z')
      }
    },
    {
      id: 'TK-261205-0199',
      userId: 'USR-001',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0418',
      status: 'Selesai',
      paymentStatus: 'Lunas',
      paymentMethod: 'QRIS Instan',
      vaNumber: '9000123400000199',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-981199',
      pickupOtp: '991244',
      subtotal: 549000,
      shippingCost: 18000,
      discount: 0,
      total: 567000,
      voucherCode: null,
      addressSnapshot: addrAyu,
      paidAt: new Date(now.getTime() - 4 * 24 * 3600 * 1000),
      readyAt: new Date(now.getTime() - 3.8 * 24 * 3600 * 1000),
      pickedUpAt: new Date(now.getTime() - 3.5 * 24 * 3600 * 1000),
      deliveredAt: new Date(now.getTime() - 2 * 24 * 3600 * 1000),
      createdAt: new Date(now.getTime() - 4 * 24 * 3600 * 1000),
      timeline: [
        { time: '4 hari lalu', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: '4 hari lalu', label: 'Pembayaran lunas', actor: 'system' },
        { time: '3 hari lalu', label: 'Dikirim oleh Andi Wijaya', actor: 'kurir' },
        { time: '2 hari lalu', label: 'Diterima oleh Resepsionis Kantor', actor: 'kurir' }
      ],
      items: [
        {
          productId: 'PRD-001',
          name: 'Earphone Wireless ANC',
          variant: 'Putih',
          qty: 1,
          unitPrice: 549000,
          image: products[0].image
        }
      ],
      payment: {
        method: 'QRIS Instan',
        amount: 567000,
        status: 'verified',
        paidAt: new Date(now.getTime() - 4 * 24 * 3600 * 1000)
      },
      pod: {
        courierId: 'KUR-SCB-0418',
        receiverName: 'Resepsionis SCBD (Titip)',
        photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
        gps: '-6.2246, 106.8097',
        note: 'Dititipkan ke meja resepsionis sesuai instruksi.',
        deliveredAt: new Date(now.getTime() - 2 * 24 * 3600 * 1000)
      }
    },
    {
      id: 'TK-261015-0185',
      userId: 'USR-004',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0412',
      status: 'Komplain',
      paymentStatus: 'Lunas',
      paymentMethod: 'Virtual Account Mandiri',
      vaNumber: '8902112233440185',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-981185',
      pickupOtp: '543210',
      subtotal: 679000,
      shippingCost: 18000,
      discount: 0,
      total: 697000,
      voucherCode: null,
      addressSnapshot: addrRaka,
      paidAt: new Date('2026-10-15T05:00:00Z'),
      readyAt: new Date('2026-10-15T08:00:00Z'),
      pickedUpAt: new Date('2026-10-15T10:00:00Z'),
      deliveredAt: new Date('2026-10-16T07:00:00Z'),
      createdAt: new Date('2026-10-15T04:50:00Z'),
      timeline: [
        { time: '15 Okt 11:50', label: 'Pesanan dibuat', actor: 'pembeli' },
        { time: '16 Okt 14:00', label: 'Paket diterima', actor: 'kurir' },
        { time: '17 Okt 09:15', label: 'Pembeli mengajukan komplain retur', actor: 'pembeli' }
      ],
      items: [
        {
          productId: 'PRD-003',
          name: 'Keyboard Mekanik Mini',
          variant: 'Putih',
          qty: 1,
          unitPrice: 679000,
          image: products[2].image
        }
      ],
      payment: {
        method: 'Virtual Account Mandiri',
        amount: 697000,
        status: 'verified',
        paidAt: new Date('2026-10-15T05:00:00Z')
      },
      pod: {
        courierId: 'KUR-SCB-0412',
        receiverName: 'Raka Pratama',
        photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
        gps: '-6.1931, 106.8331',
        note: 'Diserahkan ke penerima.',
        deliveredAt: new Date('2026-10-16T07:00:00Z')
      }
    }
  ];

  // Historical completed orders in Aug & Sep for realistic monthly chart bars
  const historicalOrders = [
    {
      id: 'TK-260812-0120',
      userId: 'USR-001',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0412',
      status: 'Selesai',
      paymentStatus: 'Lunas',
      paymentMethod: 'Virtual Account BCA',
      vaNumber: '8801000011110120',
      courier: 'MESGo Express',
      trackingNumber: 'MSX-980120',
      pickupOtp: '112233',
      subtotal: 1299000,
      shippingCost: 18000,
      discount: 100000,
      total: 1217000,
      addressSnapshot: addrAyu,
      paidAt: new Date('2026-08-12T05:00:00Z'),
      deliveredAt: new Date('2026-08-14T08:00:00Z'),
      createdAt: new Date('2026-08-12T04:45:00Z'),
      timeline: [{ time: '14 Agu', label: 'Pesanan selesai', actor: 'kurir' }],
      items: [{ productId: 'PRD-002', name: 'Smartwatch Series Fit', variant: 'Silver', qty: 1, unitPrice: 1299000, image: products[1].image }]
    },
    {
      id: 'TK-260918-0145',
      userId: 'USR-004',
      sellerId: 'USR-002',
      assignedCourierId: 'KUR-SCB-0418',
      status: 'Selesai',
      paymentStatus: 'Lunas',
      paymentMethod: 'QRIS Instan',
      vaNumber: '9000000011110145',
      courier: 'Reguler',
      trackingNumber: 'MSX-980145',
      pickupOtp: '223344',
      subtotal: 1098000,
      shippingCost: 14000,
      discount: 50000,
      total: 1062000,
      addressSnapshot: addrRaka,
      paidAt: new Date('2026-09-18T06:00:00Z'),
      deliveredAt: new Date('2026-09-20T09:00:00Z'),
      createdAt: new Date('2026-09-18T05:45:00Z'),
      timeline: [{ time: '20 Sep', label: 'Pesanan selesai', actor: 'kurir' }],
      items: [{ productId: 'PRD-001', name: 'Earphone Wireless ANC', variant: 'Hitam', qty: 2, unitPrice: 549000, image: products[0].image }]
    },
    {
      id: 'TK-261005-0170',
      userId: 'USR-001',
      sellerId: 'USR-005',
      assignedCourierId: 'KUR-SCB-0412',
      status: 'Selesai',
      paymentStatus: 'Lunas',
      paymentMethod: 'QRIS Instan',
      vaNumber: '9000000011110170',
      courier: 'Same Day',
      trackingNumber: 'MSX-980170',
      pickupOtp: '334455',
      subtotal: 798000,
      shippingCost: 35000,
      discount: 0,
      total: 833000,
      addressSnapshot: addrAyu,
      paidAt: new Date('2026-10-05T03:00:00Z'),
      deliveredAt: new Date('2026-10-05T11:00:00Z'),
      createdAt: new Date('2026-10-05T02:50:00Z'),
      timeline: [{ time: '05 Okt', label: 'Pesanan selesai', actor: 'kurir' }],
      items: [{ productId: 'PRD-007', name: 'Power Bank MagSafe 10.000mAh', variant: 'Hitam', qty: 2, unitPrice: 399000, image: products[6].image }]
    }
  ];

  for (const ord of [...ordersData, ...historicalOrders]) {
    const { items, payment, pod, ...orderFields } = ord;
    await prisma.order.create({
      data: {
        ...orderFields,
        items: { create: items },
        ...(payment ? { payments: { create: payment } } : {}),
        ...(pod ? { pod: { create: pod } } : {})
      }
    });
  }

  await prisma.review.createMany({
    data: [
      {
        orderId: 'TK-261205-0199',
        productId: 'PRD-001',
        userId: 'USR-001',
        rating: 5,
        tags: ['Suara Jernih', 'Pengiriman Cepat', 'Packing Rapi'],
        comment: 'ANC bekerja maksimal di KRL, suara jernih, baterai benar-benar awet dipakai seharian!'
      },
      {
        orderId: 'TK-260918-0145',
        productId: 'PRD-001',
        userId: 'USR-004',
        rating: 5,
        tags: ['Nyaman Dipakai', 'Sesuai Deskripsi'],
        comment: 'Bluetooth cepat nyambung ke laptop dan HP sekaligus. Worth it untuk harganya.'
      },
      {
        orderId: 'TK-261204-0198',
        productId: 'PRD-002',
        userId: 'USR-001',
        rating: 5,
        tags: ['Kualitas Premium', 'Layar Tajam'],
        comment: 'Layar AMOLED terang banget saat lari siang hari dan sensor detak jantung akurat.'
      },
      {
        orderId: 'TK-261015-0185',
        productId: 'PRD-003',
        userId: 'USR-004',
        rating: 4,
        tags: ['Switch Senyap'],
        comment: 'Typing feel enak banget untuk ngoding, tapi kemasan agak penyok di sudut.'
      }
    ]
  });

  await prisma.productDiscussion.createMany({
    data: [
      {
        productId: 'PRD-001',
        userId: 'USR-004',
        authorRole: 'pembeli',
        question: 'Apakah earphone ini mendukung koneksi multi-point ke 2 perangkat bersamaan?',
        answer: 'Halo! Ya, Earphone Wireless ANC mendukung Bluetooth 5.3 Multi-point untuk tersambung ke laptop dan smartphone secara bersamaan.',
        answeredById: 'USR-002',
        answeredAt: new Date(now.getTime() - 24 * 3600 * 1000)
      },
      {
        productId: 'PRD-002',
        userId: 'USR-001',
        authorRole: 'pembeli',
        question: 'Apakah strap bawaan bisa diganti dengan strap standar 22mm?',
        answer: null
      }
    ]
  });

  await prisma.complaint.create({
    data: {
      id: 'CMP-001',
      orderId: 'TK-261015-0185',
      userId: 'USR-004',
      category: 'Kemasan & Switch',
      description: 'Terdapat 1 tombol angka yang agak macet setelah 2 hari pemakaian.',
      status: 'Menunggu Review'
    }
  });

  await prisma.supportMessage.createMany({
    data: [
      {
        userId: 'USR-001',
        senderId: 'USR-003',
        senderRole: 'cs',
        senderName: 'Dina Sari (CS MESGo)',
        orderId: null,
        text: 'Halo Ayu! Ada yang bisa tim CS MESGo bantu terkait pesanan atau pengiriman hari ini?'
      },
      {
        userId: 'USR-001',
        senderId: 'USR-001',
        senderRole: 'pembeli',
        senderName: 'Ayu Pratiwi',
        orderId: 'TK-261209-0210',
        text: 'Saya sudah unggah bukti transfer untuk TK-261209-0210, mohon dibantu konfirmasi ya.'
      },
      {
        userId: 'USR-004',
        senderId: 'USR-004',
        senderRole: 'pembeli',
        senderName: 'Raka Pratama',
        orderId: 'TK-261015-0185',
        text: 'Halo CS, saya sudah ajukan komplain untuk keyboard pesanan TK-261015-0185, kapan bisa diputuskan?'
      }
    ]
  });

  console.log('Seed completed cleanly: 10 users, 7 products, 11 orders, reviews, discussions, complaints.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
