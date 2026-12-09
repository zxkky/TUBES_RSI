# MESGo Full-Stack Platform

Aplikasi web e-commerce MESGo dengan arsitektur **Next.js App Router API** (`backend/`, port `3001`), **Vite React** (`frontend/`, port `5173`), dan database **MySQL + Prisma ORM**.

## Fitur & Peran

1. **Pembeli**: Katalog produk, filter, wishlist, keranjang per-user, checkout dengan perhitungan subtotal/voucher/ongkir di server, upload bukti transfer / webhook pembayaran, pelacakan pesanan, ulasan produk, komplain, serta chat CS & diskusi produk.
2. **Penjual (`penjual`)**: Kelola produk milik sendiri, tandai pesanan siap serah (`Menunggu Pickup`), dan balas diskusi produk.
3. **Internal (`internal`)** dengan pemisahan divisi:
   - `marketing`: Kelola kampanye & voucher promo.
   - `gudang`: Kelola stok produk & penugasan kurir.
   - `keuangan`: Verifikasi bukti transfer pembayaran pembeli.
   - `cs`: Tangani inbox support pembeli & keputusan komplain retur.
   - Ringkasan eksekutif dihitung langsung dari agregasi database MySQL.
4. **Kurir (`kurir`)**: Daftar tugas pengiriman pribadi, verifikasi pickup menggunakan OTP / nomor resi per pesanan, dan upload Proof of Delivery (foto, GPS, nama penerima).

## Prasyarat

- Node.js 18+
- MySQL 8+ (misalnya Laragon / XAMPP / Docker)

## Setup Awal

1. **Clone repository & masuk ke folder proyek:**
   ```bash
   git clone <repo-url>
   cd <project-directory>
   ```

2. **Install seluruh dependencies:**
   ```bash
   npm run install:all
   ```

3. **Siapkan file environment (`.env`):**
   Salin template `.env.example` ke `.env` (di root dan di folder `backend/`), lalu sesuaikan kredensial MySQL dan secret JWT:
   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

4. **Buat database MySQL & jalankan migrasi + seed:**
   Pastikan service MySQL sudah aktif dan database `mesgo` tersedia (`CREATE DATABASE IF NOT EXISTS mesgo;`), lalu jalankan:
   ```bash
   npm --prefix backend run db:push
   npm --prefix backend run db:seed
   ```

5. **Jalankan server development (backend + frontend):**
   ```bash
   npm run dev
   ```
   - Backend API: `http://localhost:3001`
   - Frontend App: `http://localhost:5173`

> Catatan: Versi arsip prototype HTML statis dipindahkan ke branch `archive`.
