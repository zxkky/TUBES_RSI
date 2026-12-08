import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'mesgo-db.json');

function createSeedData() {
  return {
    users: [
      {
        id: 'USR-001',
        name: 'Ayu Pratiwi',
        nickname: 'Ayu',
        email: 'ayu.pratiwi@example.com',
        password: 'password123',
        phone: '0812-3456-7890',
        role: 'pembeli',
        twoFactor: true,
        joined: 'Jan 2026'
      },
      {
        id: 'USR-002',
        name: 'MESGo Official',
        email: 'seller@mesgo.id',
        password: 'password123',
        phone: '021-5550-1234',
        role: 'penjual',
        verified: true
      },
      {
        id: 'USR-003',
        name: 'Dina Sari',
        email: 'dina.sari@mesgo.id',
        password: 'password123',
        phone: '0811-2233-4455',
        role: 'internal',
        division: 'MESGo Operations • CS & Manajemen'
      },
      {
        id: 'KUR-SCB-0412',
        name: 'Budi Santoso',
        email: 'kurir.sicepat@mesgo.id',
        password: 'password123',
        phone: '0813-7788-9900',
        role: 'kurir',
        partner: 'SiCepat BEST',
        vehicle: 'Motor Operasional • B 4821 KRG',
        area: 'Jakarta Selatan • Gudang Kemang & Hub Jabodetabek',
        sla: '98,4%',
        rating: '4,9 / 5'
      }
    ],
    addresses: [
      {
        id: 'ADR-001',
        userId: 'USR-001',
        label: 'Rumah',
        recipient: 'Ayu Pratiwi',
        phone: '0812-3456-7890',
        province: 'DKI Jakarta',
        city: 'Jakarta Selatan',
        district: 'Kebayoran Baru',
        street: 'Jl. Melati No. 18',
        postalCode: '12120',
        note: 'Titipkan di resepsionis jika tidak ada di rumah.',
        isPrimary: true
      },
      {
        id: 'ADR-002',
        userId: 'USR-001',
        label: 'Kantor',
        recipient: 'Ayu Pratiwi',
        phone: '0812-3456-7890',
        province: 'DKI Jakarta',
        city: 'Jakarta Selatan',
        district: 'Senayan',
        street: 'Jl. Jend. Sudirman Kav. 52',
        postalCode: '12190',
        note: 'Lobby Gedung A.',
        isPrimary: false
      }
    ],
    products: [
      {
        id: 'PRD-001',
        sku: 'AUD-EP2-W',
        name: 'Earbuds Pro 2',
        category: 'Audio',
        price: 1299000,
        originalPrice: 1600000,
        discountPercent: 19,
        stock: 128,
        restockThreshold: 20,
        rack: 'A-02-04',
        rating: 4.9,
        reviewsCount: 128,
        soldCount: 450,
        variants: ['Putih', 'Hitam'],
        description:
          'Nikmati audio detail dengan peredam bising aktif (ANC), mode transparansi, dan koneksi Bluetooth 5.3. Desain ringan dan nyaman untuk bekerja, olahraga, serta perjalanan sehari-hari.',
        specs: {
          Koneksi: 'Bluetooth 5.3',
          'Daya tahan': 'Hingga 30 jam dengan case',
          'Ketahanan air': 'IPX4',
          Fitur: 'ANC • Touch control • USB-C',
          Garansi: 'Garansi resmi 12 bulan'
        },
        videoDuration: '02:34',
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&q=80',
        badge: 'BARU'
      },
      {
        id: 'PRD-002',
        sku: 'GAD-SW8-B',
        name: 'Smart Watch Series 8',
        category: 'Gadget',
        price: 3500000,
        originalPrice: 4200000,
        discountPercent: 17,
        stock: 8,
        restockThreshold: 10,
        rack: 'B-01-02',
        rating: 4.8,
        reviewsCount: 96,
        soldCount: 84,
        variants: ['Hitam', 'Silver'],
        description:
          'Smartwatch layar AMOLED Always-On, pemantauan detak jantung, SpO2, GPS terintegrasi, dan tahan air 5ATM untuk aktivitas harian maupun olahraga.',
        specs: {
          Layar: '1.9" AMOLED Always-On',
          'Daya tahan': 'Hingga 7 hari',
          'Ketahanan air': '5ATM',
          Fitur: 'GPS • SpO2 • Notifikasi',
          Garansi: 'Garansi resmi 12 bulan'
        },
        videoDuration: '01:55',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
        badge: 'BARU'
      },
      {
        id: 'PRD-003',
        sku: 'HOM-MUG-K',
        name: 'Mug Keramik Minimalis',
        category: 'Rumah Tangga',
        price: 89000,
        originalPrice: 120000,
        discountPercent: 26,
        stock: 240,
        restockThreshold: 30,
        rack: 'C-03-01',
        rating: 4.9,
        reviewsCount: 74,
        soldCount: 360,
        variants: ['Krem', 'Putih'],
        description:
          'Mug keramik tebal 350ml dengan finishing matte minimalis, aman untuk microwave dan dishwasher, cocok untuk kopi atau teh pagi.',
        specs: {
          Material: 'Keramik Stoneware Premium',
          Kapasitas: '350 ml',
          Ketahanan: 'Microwave & Dishwasher Safe',
          Garansi: 'Garansi pecah saat pengiriman'
        },
        videoDuration: '01:10',
        image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80',
        badge: 'BARU'
      },
      {
        id: 'PRD-004',
        sku: 'AUD-SPK-M',
        name: 'Speaker Mini',
        category: 'Audio',
        price: 275000,
        originalPrice: 350000,
        discountPercent: 21,
        stock: 5,
        restockThreshold: 10,
        rack: 'A-04-01',
        rating: 4.7,
        reviewsCount: 52,
        soldCount: 112,
        variants: ['Hitam', 'Biru'],
        description: 'Speaker Bluetooth portabel 10W dengan bass bertenaga, baterai 12 jam, dan desain ringkas.',
        specs: {
          Output: '10W Stereo Driver',
          Koneksi: 'Bluetooth 5.2 & AUX',
          'Daya tahan': '12 jam pemutaran'
        },
        videoDuration: '01:40',
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=80',
        badge: 'TERLARIS'
      },
      {
        id: 'PRD-005',
        sku: 'FAS-TEE-W',
        name: 'Kaos Basic Putih',
        category: 'Fashion',
        price: 120000,
        originalPrice: 159000,
        discountPercent: 25,
        stock: 96,
        restockThreshold: 15,
        rack: 'D-01-05',
        rating: 4.8,
        reviewsCount: 64,
        soldCount: 156,
        variants: ['M', 'L', 'XL'],
        description: 'Kaos katun combed 24s adem dan nyaman dipakai sehari-hari dengan jahitan rapi.',
        specs: {
          Bahan: '100% Cotton Combed 24s',
          Potongan: 'Regular Fit'
        },
        videoDuration: '00:50',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
        badge: 'PROMO'
      },
      {
        id: 'PRD-006',
        sku: 'GAD-USB-C',
        name: 'Kabel USB-C Fast Charge',
        category: 'Gadget',
        price: 45000,
        originalPrice: 65000,
        discountPercent: 31,
        stock: 12,
        restockThreshold: 20,
        rack: 'B-02-09',
        rating: 4.8,
        reviewsCount: 41,
        soldCount: 210,
        variants: ['1m', '2m'],
        description: 'Kabel braided nylon USB-C mendukung fast charging 65W dan transfer data cepat.',
        specs: {
          Daya: 'PD 65W Fast Charge',
          Material: 'Braided Nylon'
        },
        videoDuration: '00:45',
        image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=700&q=80',
        badge: 'HEMAT'
      }
    ],
    vouchers: [
      {
        code: 'HEMAT50',
        title: 'Potongan Belanja',
        type: 'fixed',
        value: 50000,
        maxDiscount: 50000,
        minSpend: 1000000,
        quota: 500,
        used: 180,
        period: '01–31 Okt 2026',
        status: 'Aktif',
        description: 'Potongan Rp 50.000 untuk minimum belanja Rp 1.000.000.'
      },
      {
        code: 'ONGKIR18',
        title: 'Subsidi Ongkir',
        type: 'shipping',
        value: 18000,
        maxDiscount: 18000,
        minSpend: 0,
        quota: 300,
        used: 120,
        period: '01–31 Okt 2026',
        status: 'Aktif',
        description: 'Gratis ongkir hingga Rp 18.000 tanpa minimum belanja (JNE, J&T, SiCepat).'
      },
      {
        code: 'AUDIO10',
        title: 'Kategori Audio',
        type: 'percent',
        value: 10,
        maxDiscount: 75000,
        minSpend: 500000,
        quota: 320,
        used: 120,
        period: '10–31 Okt 2026',
        status: 'Aktif',
        description: 'Diskon 10% maks. Rp 75.000 khusus produk Audio dengan min. belanja Rp 500.000.'
      }
    ],
    cart: [
      { id: 'CRT-1', productId: 'PRD-001', variant: 'Putih', qty: 1, selected: true },
      { id: 'CRT-2', productId: 'PRD-003', variant: 'Krem', qty: 2, selected: true }
    ],
    wishlist: ['PRD-001', 'PRD-002'],
    orders: [
      {
        id: 'TK-261015-0210',
        userId: 'USR-001',
        customerName: 'Ayu Pratiwi',
        customerPhone: '0812-3456-7890',
        date: '15 Okt 2026, 14.48 WIB',
        status: 'Menunggu bayar',
        items: [
          { productId: 'PRD-001', name: 'Earbuds Pro 2', variant: 'Putih', qty: 1, unitPrice: 1299000 },
          { productId: 'PRD-003', name: 'Mug Keramik Minimalis', variant: 'Krem', qty: 2, unitPrice: 89000 }
        ],
        subtotal: 1477000,
        shippingCost: 18000,
        discount: 50000,
        total: 1445000,
        voucherCode: 'HEMAT50',
        paymentMethod: 'BCA Virtual Account',
        vaNumber: '8801 2610 1502 10',
        courierName: 'JNE REG',
        trackingNumber: 'JNE-261015-0210',
        pickupOtp: 'PKP-0210',
        assignedCourierId: '',
        address: 'Jl. Melati No. 18, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12120',
        note: 'Mohon dikemas aman, terima kasih.',
        pod: null
      },
      {
        id: 'TK-261010-0142',
        userId: 'USR-001',
        customerName: 'Ayu Pratiwi',
        customerPhone: '0812-3456-7890',
        date: '10 Okt 2026, 10.18 WIB',
        status: 'Komplain',
        items: [
          { productId: 'PRD-001', name: 'Earbuds Pro 2', variant: 'Putih', qty: 1, unitPrice: 1299000 },
          { productId: 'PRD-003', name: 'Mug Keramik Minimalis', variant: 'Krem', qty: 2, unitPrice: 89000 }
        ],
        subtotal: 1477000,
        shippingCost: 18000,
        discount: 50000,
        total: 1445000,
        voucherCode: 'HEMAT50',
        paymentMethod: 'BCA Virtual Account',
        courierName: 'JNE REG',
        trackingNumber: 'JNE0126100142',
        pickupOtp: 'PKP-0142',
        assignedCourierId: 'KUR-SCB-0412',
        address: 'Jl. Melati No. 18, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12120',
        note: 'Komplain CMP-0142 sedang ditinjau oleh Dina Sari.',
        pod: {
          photoName: 'IMG_POD_261010_0142.JPG',
          gps: '-6.2442, 106.7991',
          receiver: 'Ayu Pratiwi',
          deliveredAt: '14 Okt 2026, 15:42 WIB',
          note: 'Diterima oleh Ayu Pratiwi (ada pengajuan komplain).',
          verified: true
        }
      },
      {
        id: 'TK-261013-0188',
        userId: 'USR-001',
        customerName: 'Ayu Pratiwi',
        customerPhone: '0812-3456-7890',
        date: '13 Okt 2026, 09.10 WIB',
        status: 'Selesai',
        items: [{ productId: 'PRD-002', name: 'Smart Watch Series 8', variant: 'Hitam', qty: 1, unitPrice: 3500000 }],
        subtotal: 3500000,
        shippingCost: 18000,
        discount: 0,
        total: 3518000,
        voucherCode: '',
        paymentMethod: 'QRIS',
        courierName: 'SiCepat BEST',
        trackingNumber: 'SCB-261013-0188',
        pickupOtp: 'PKP-0188',
        assignedCourierId: 'KUR-SCB-0412',
        address: 'Jl. Melati No. 18, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12120',
        note: '',
        pod: {
          photoName: 'IMG_POD_261013_0188.JPG',
          gps: '-6.2442, 106.7991',
          receiver: 'Ayu Pratiwi',
          deliveredAt: '14 Okt 2026, 11:20 WIB',
          note: 'Paket diterima dalam kondisi tersegel baik.',
          verified: true
        }
      },
      {
        id: 'TK-261115-0026',
        userId: 'USR-001',
        customerName: 'Fajar Ramadhan',
        customerPhone: '0813-9900-1122',
        date: '15 Nov 2026, 10.00 WIB',
        status: 'Diproses',
        items: [{ productId: 'PRD-001', name: 'Earbuds Pro 2', variant: 'Hitam', qty: 1, unitPrice: 1299000 }],
        subtotal: 1299000,
        shippingCost: 18000,
        discount: 50000,
        total: 1267000,
        voucherCode: 'HEMAT50',
        paymentMethod: 'BCA Virtual Account',
        courierName: 'SiCepat BEST',
        trackingNumber: 'SCB-261115-0026',
        pickupOtp: 'PKP-0026',
        assignedCourierId: '',
        address: 'Jl. Margonda Raya No. 88, Depok, Jawa Barat 16424',
        note: 'Mohon dibungkus bubble wrap tebal.',
        pod: null
      },
      {
        id: 'TK-260912-0005',
        userId: 'USR-001',
        customerName: 'Dina Maharani',
        customerPhone: '0815-4433-2211',
        date: '12 Sep 2026, 11.20 WIB',
        status: 'Menunggu Pickup',
        items: [{ productId: 'PRD-005', name: 'Kaos Basic Putih', variant: 'L', qty: 1, unitPrice: 120000 }],
        subtotal: 120000,
        shippingCost: 28000,
        discount: 0,
        total: 148000,
        voucherCode: '',
        paymentMethod: 'QRIS',
        courierName: 'SiCepat BEST',
        trackingNumber: 'SCB-260912-0005',
        pickupOtp: 'PKP-0005',
        assignedCourierId: 'KUR-SCB-0412',
        address: 'Jl. Pandanaran No. 45, Kec. Semarang Tengah, Kota Semarang 50134',
        note: '',
        pod: null
      },
      {
        id: 'TK-261025-0020',
        userId: 'USR-001',
        customerName: 'Yoga Pratama',
        customerPhone: '0819-6655-4433',
        date: '25 Okt 2026, 13.40 WIB',
        status: 'Menunggu Pickup',
        items: [{ productId: 'PRD-004', name: 'Speaker Mini', variant: 'Hitam', qty: 1, unitPrice: 275000 }],
        subtotal: 275000,
        shippingCost: 18000,
        discount: 0,
        total: 293000,
        voucherCode: '',
        paymentMethod: 'BCA Virtual Account',
        courierName: 'SiCepat BEST',
        trackingNumber: 'SCB-261025-0020',
        pickupOtp: 'PKP-0020',
        assignedCourierId: 'KUR-SCB-0412',
        address: 'Jl. Besar Ijen No. 28, Kec. Klojen, Kota Malang 65119',
        note: '',
        pod: null
      },
      {
        id: 'TK-261106-0023',
        userId: 'USR-001',
        customerName: 'Nadia Putri',
        customerPhone: '0812-8899-4455',
        date: '06 Nov 2026, 11.05 WIB',
        status: 'Dalam Pengiriman',
        items: [{ productId: 'PRD-001', name: 'Earbuds Pro 2', variant: 'Putih', qty: 1, unitPrice: 1299000 }],
        subtotal: 1299000,
        shippingCost: 18000,
        discount: 50000,
        total: 1267000,
        voucherCode: 'HEMAT50',
        paymentMethod: 'Kartu Debit',
        courierName: 'SiCepat BEST',
        trackingNumber: 'SCB-261106-0023',
        pickupOtp: 'PKP-0023',
        assignedCourierId: 'KUR-SCB-0412',
        address: 'Jl. Raya Darmo No. 112, Kec. Wonokromo, Kota Surabaya, Jawa Timur 60241',
        note: 'Hubungi penerima 15 menit sebelum tiba.',
        pod: null
      },
      {
        id: 'TK-260903-0001',
        userId: 'USR-001',
        customerName: 'Ayu Pratiwi',
        customerPhone: '0812-3456-7890',
        date: '03 Sep 2026, 10.00 WIB',
        status: 'Selesai',
        items: [{ productId: 'PRD-001', name: 'Earbuds Pro 2', variant: 'Hitam', qty: 1, unitPrice: 1299000 }],
        subtotal: 1299000,
        shippingCost: 18000,
        discount: 50000,
        total: 1267000,
        voucherCode: 'HEMAT50',
        paymentMethod: 'BCA Virtual Account',
        courierName: 'J&T Express',
        trackingNumber: 'JNT-260903-0001',
        pickupOtp: 'PKP-0001',
        assignedCourierId: 'KUR-SCB-0412',
        address: 'Jl. Kemang Utara No. 18, Jakarta Selatan',
        note: '',
        pod: {
          photoName: 'IMG_POD_260903_0001.JPG',
          gps: '-6.2607, 106.8142',
          receiver: 'Ayu Pratiwi',
          deliveredAt: '04 Sep 2026, 14:20 WIB',
          note: 'Paket diterima langsung oleh Ayu Pratiwi dalam kondisi tersegel baik.',
          verified: true
        }
      }
    ],
    supportMessages: [
      {
        id: 'MSG-1',
        sender: 'Ayu Pratiwi',
        role: 'pembeli',
        time: '09.12 WIB',
        text: 'Halo, earbuds kiri saya tidak mengeluarkan suara. Pesanan TK-261010-0142 sudah diterima kemarin.'
      },
      {
        id: 'MSG-2',
        sender: 'Dina • Customer Service',
        role: 'cs',
        time: '09.13 WIB',
        text: 'Halo Kak Ayu. Mohon maaf atas kendalanya. Apakah sudah dicoba mengisi daya dan memasangkan ulang?'
      },
      {
        id: 'MSG-3',
        sender: 'Ayu Pratiwi',
        role: 'pembeli',
        time: '09.14 WIB',
        text: 'Sudah, Kak. Earbuds kanan normal. Saya punya foto dan video saat unboxing.'
      },
      {
        id: 'MSG-4',
        sender: 'Dina • Customer Service',
        role: 'cs',
        time: '09.15 WIB',
        text: 'Terima kasih. Silakan unggah bukti di Detail Pesanan → Ajukan komplain. Kami bantu pemeriksaan dan retur tanpa biaya.'
      }
    ],
    discussions: [
      {
        id: 'DSC-1',
        productId: 'PRD-001',
        productName: 'Earbuds Pro 2',
        user: 'Ayu Pratiwi',
        date: '14 Okt 2026',
        question: 'Apakah ada garansi resmi dan bisa dipakai untuk iPhone/Android?',
        reply: 'MESGo Official: Ya kak, garansi resmi 12 bulan dan kompatibel iOS & Android via Bluetooth 5.3.'
      },
      {
        id: 'DSC-2',
        productId: 'PRD-004',
        productName: 'Speaker Mini',
        user: 'Rizky Saputra',
        date: '15 Okt 2026',
        question: 'Stok tinggal 5 ya kak? Apakah bisa kirim hari ini pakai SiCepat BEST?',
        reply: ''
      }
    ],
    complaints: [
      {
        id: 'CMP-0142',
        orderId: 'TK-261010-0142',
        customer: 'Ayu Pratiwi',
        issue: 'Earbuds kiri tidak berfungsi',
        detail: 'Earbuds kiri tidak bersuara setelah diisi daya dan dipasangkan ulang; earbuds kanan normal.',
        status: 'Ditinjau',
        priority: 'Tinggi',
        agent: 'Dina Sari',
        attachments: ['kondisi-earbuds.jpg (2,4 MB)', 'unboxing.mp4 (24 MB • 00:48)'],
        refundAmount: 1255026
      },
      {
        id: 'CMP-0156',
        orderId: 'TK-261011-0156',
        customer: 'Rizky Saputra',
        issue: 'Pengiriman terlambat',
        detail: 'Paket melewati estimasi pengiriman 1 hari.',
        status: 'Baru',
        priority: 'Tinggi',
        agent: 'Fajar',
        attachments: ['resi-tracking.png (1,1 MB)'],
        refundAmount: 0
      },
      {
        id: 'RET-0130',
        orderId: 'TK-261009-0130',
        customer: 'Nadia Putri',
        issue: 'Ukuran tidak sesuai',
        detail: 'Ingin tukar ukuran M ke L.',
        status: 'Menunggu retur',
        priority: 'Normal',
        agent: 'Intan',
        attachments: ['foto-kemasan.jpg (1,6 MB)'],
        refundAmount: 120000
      }
    ],
    reviews: [
      {
        id: 'REV-1',
        orderId: 'TK-260903-0001',
        productName: 'Earbuds Pro 2',
        user: 'Ayu Pratiwi',
        rating: 5,
        comment: 'Suara jernih, ANC berfungsi baik, pengiriman cepat!',
        date: '05 Sep 2026'
      },
      {
        id: 'REV-2',
        orderId: 'TK-261003-0097',
        productName: 'Mug Keramik Minimalis',
        user: 'Rizky Saputra',
        rating: 5,
        comment: 'Packing sangat rapi dan aman sampai tujuan.',
        date: '10 Okt 2026'
      }
    ]
  };
}

export function readDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export function writeDb(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  return data;
}
