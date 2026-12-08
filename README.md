# MESGo — Full-Stack E-Commerce Application

Aplikasi e-commerce terpadu **MESGo** yang mengimplementasikan seluruh desain Figma (Pembeli, Penjual, Internal Operations, dan Kurir Pengiriman) dalam **Next.js API Backend** + **Vite React Frontend** dengan skema database MySQL.

## Struktur Folder
```text
TUBES/
├── backend/                  # Next.js 15 App Router API Server (port 3001)
│   ├── src/app/api/          # Endpoint auth, products, cart, wishlist, orders, vouchers, support, internal
│   └── src/lib/db.js         # Persistent store & seed data MESGo
├── frontend/                 # Vite + React Application (port 5173)
│   └── src/
│       ├── layouts/          # StorefrontLayout & WorkspaceLayout (Figma 1:1)
│       ├── services/         # API client (api.js)
│       ├── styles/           # Design tokens & styles (mesgo.css)
│       └── pages/
│           ├── auth/         # Login, Daftar, Lupa & Reset Kata Sandi
│           ├── buyer/        # Beranda, Katalog, Detail, Wishlist, Promo, Keranjang, Checkout, Pesanan, Chat, Ulasan, Akun
│           ├── seller/       # Kelola Produk & Diskusi, Pesanan Masuk, Performa Toko
│           ├── internal/     # Executive Summary, Marketing, Gudang, Penugasan Kurir, Keuangan, Support, Komplain, Pengaturan
│           └── courier/      # Login Mitra, Pengiriman & Resi, Pickup Gudang, Rute, Riwayat POD, Profil
├── database/
│   └── schema.sql            # Skema MySQL 8.x (8 tabel mesgo)
├── archive/
│   └── static-html/          # Arsip prototipe HTML statis awal
├── .gitignore
├── package.json              # Root scripts (npm run dev / npm run build)
└── README.md
```

## Cara Menjalankan

Dari folder `C:\Users\Asus\KULIAH\RSI\TUBES`:

```powershell
npm run dev
```

Lalu buka browser ke **`http://localhost:5173`** (API Next.js berjalan di port `3001`).
