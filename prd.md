# PRD — LUXE THREAD | Fashion E-Commerce Platform
**Product Requirements Document**
**Versi:** 1.0.0
**Tanggal:** 29 Mei 2026
**Stack:** Laravel 13 · MySQL · Google Sheets API · Blade/Livewire · Tailwind CSS

---

## 1. Ringkasan Eksekutif

**Luxe Thread** adalah platform e-commerce fashion modern yang memungkinkan pelanggan menelusuri katalog produk pakaian, melakukan pembelian tanpa registrasi (guest checkout), dan menyelesaikan pembayaran via QRIS. Admin mengelola seluruh produk, pesanan, dan laporan melalui dashboard yang terotentikasi. Semua transaksi disinkronkan ke Google Spreadsheet sebagai laporan real-time.

---

## 2. Tujuan Produk

| Tujuan | Indikator Keberhasilan |
|--------|----------------------|
| Meningkatkan penjualan fashion online | ≥ 50 transaksi/bulan dalam 3 bulan pertama |
| Pengalaman belanja tanpa hambatan | Checkout selesai < 3 menit |
| Manajemen produk mudah untuk admin | Upload produk < 2 menit per item |
| Laporan otomatis via Google Sheets | Data terupdate dalam 60 detik setelah order masuk |

---

## 3. Scope & Non-Scope

### ✅ Dalam Scope
- Katalog produk dengan filter, search, dan kategori
- Guest checkout (tanpa login pembeli)
- Proses checkout 3 langkah (Data Pemesan → Review → Pembayaran)
- Pembayaran via QRIS
- Konfirmasi pembayaran via WhatsApp
- Dashboard admin (login-only)
- CRUD produk oleh admin
- Manajemen pesanan oleh admin
- Sinkronisasi data ke Google Spreadsheet
- Notifikasi WhatsApp otomatis ke admin

### ❌ Di Luar Scope
- Login/registrasi pembeli
- Fitur review & rating produk (v2)
- Integrasi payment gateway otomatis (v2)
- Multi-admin / role management (v2)
- Mobile app native (v2)

---

## 4. Personas Pengguna

### 4.1 Pembeli (Guest)
- Usia: 18–35 tahun
- Perangkat: Mobile-first (70%), Desktop (30%)
- Motivasi: Mencari pakaian stylish, proses beli mudah dan cepat
- Pain Point: Checkout yang panjang, wajib daftar akun

### 4.2 Admin Toko
- Pemilik atau staf toko fashion
- Perlu mengelola produk, stok, dan pesanan harian
- Menggunakan laptop/desktop
- Ingin laporan langsung masuk ke Google Sheets

---

## 5. Arsitektur Sistem

```
┌─────────────────────────────────────────────┐
│               FRONTEND (Blade + Livewire)    │
│  Storefront (Guest) │ Admin Dashboard        │
└──────────┬──────────┴──────────┬─────────────┘
           │                     │
┌──────────▼──────────────────────▼────────────┐
│              LARAVEL 13 BACKEND               │
│  Routes · Controllers · Models · Services    │
└──────┬───────────────────────────┬────────────┘
       │                           │
┌──────▼──────┐          ┌─────────▼──────────┐
│   MySQL DB  │          │  Google Sheets API  │
│  (Utama)    │          │  (Laporan/Backup)   │
└─────────────┘          └────────────────────┘
```

---

## 6. Struktur Database MySQL

### 6.1 Tabel `admins`
```sql
CREATE TABLE admins (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) UNIQUE NOT NULL,
    password        VARCHAR(255) NOT NULL,
    remember_token  VARCHAR(100) NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL
);
```

### 6.2 Tabel `categories`
```sql
CREATE TABLE categories (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    slug        VARCHAR(120) UNIQUE NOT NULL,
    description TEXT NULL,
    is_active   TINYINT(1) DEFAULT 1,
    sort_order  INT DEFAULT 0,
    created_at  TIMESTAMP NULL,
    updated_at  TIMESTAMP NULL
);
```

### 6.3 Tabel `products`
```sql
CREATE TABLE products (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id     BIGINT UNSIGNED NOT NULL,
    name            VARCHAR(200) NOT NULL,
    slug            VARCHAR(220) UNIQUE NOT NULL,
    description     TEXT NULL,
    price           DECIMAL(12, 2) NOT NULL,
    original_price  DECIMAL(12, 2) NULL,      -- untuk badge diskon
    stock           INT UNSIGNED DEFAULT 0,
    sku             VARCHAR(100) UNIQUE NULL,
    weight          INT NULL,                  -- gram, untuk info pengiriman
    sizes           JSON NULL,                 -- ["S","M","L","XL","XXL"]
    colors          JSON NULL,                 -- ["#FFFFFF","#000000"]
    images          JSON NULL,                 -- array path gambar
    thumbnail       VARCHAR(500) NULL,
    is_featured     TINYINT(1) DEFAULT 0,
    is_active       TINYINT(1) DEFAULT 1,
    views           INT UNSIGNED DEFAULT 0,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

### 6.4 Tabel `orders`
```sql
CREATE TABLE orders (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_number        VARCHAR(50) UNIQUE NOT NULL,  -- ORD-20260529-001
    -- Data Pemesan (Form Step 1)
    customer_name       VARCHAR(150) NOT NULL,
    customer_phone      VARCHAR(20) NOT NULL,
    customer_email      VARCHAR(150) NULL,
    -- Data Pengiriman (Form Step 2)
    shipping_address    TEXT NOT NULL,
    shipping_city       VARCHAR(100) NOT NULL,
    shipping_province   VARCHAR(100) NOT NULL,
    shipping_postal     VARCHAR(10) NOT NULL,
    shipping_notes      TEXT NULL,
    -- Data Pesanan (Form Step 3 / Summary)
    subtotal            DECIMAL(12, 2) NOT NULL DEFAULT 0,
    shipping_cost       DECIMAL(12, 2) NOT NULL DEFAULT 0,
    discount_amount     DECIMAL(12, 2) NOT NULL DEFAULT 0,
    total_amount        DECIMAL(12, 2) NOT NULL,
    -- Status & Pembayaran
    status              ENUM('pending','paid','processing','shipped','delivered','cancelled') DEFAULT 'pending',
    payment_method      VARCHAR(50) DEFAULT 'qris',
    payment_proof       VARCHAR(500) NULL,     -- path foto bukti TF
    payment_confirmed_at TIMESTAMP NULL,
    whatsapp_sent       TINYINT(1) DEFAULT 0,
    notes               TEXT NULL,
    -- Sinkronisasi
    synced_to_sheets    TINYINT(1) DEFAULT 0,
    sheets_row_id       INT NULL,
    created_at          TIMESTAMP NULL,
    updated_at          TIMESTAMP NULL
);
```

### 6.5 Tabel `order_items`
```sql
CREATE TABLE order_items (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT UNSIGNED NOT NULL,
    product_id  BIGINT UNSIGNED NULL,
    product_name    VARCHAR(200) NOT NULL,     -- snapshot nama produk
    product_sku     VARCHAR(100) NULL,
    variant_size    VARCHAR(20) NULL,
    variant_color   VARCHAR(50) NULL,
    quantity        INT UNSIGNED NOT NULL DEFAULT 1,
    unit_price      DECIMAL(12, 2) NOT NULL,
    subtotal        DECIMAL(12, 2) NOT NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON SET NULL
);
```

### 6.6 Tabel `cart_sessions`
```sql
CREATE TABLE cart_sessions (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    session_id  VARCHAR(100) NOT NULL,
    product_id  BIGINT UNSIGNED NOT NULL,
    quantity    INT UNSIGNED DEFAULT 1,
    variant_size    VARCHAR(20) NULL,
    variant_color   VARCHAR(50) NULL,
    created_at  TIMESTAMP NULL,
    updated_at  TIMESTAMP NULL,
    INDEX idx_session (session_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

### 6.7 Tabel `settings`
```sql
CREATE TABLE settings (
    id      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    key     VARCHAR(100) UNIQUE NOT NULL,
    value   TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

-- Seed data settings
INSERT INTO settings (key, value) VALUES
('store_name', 'Luxe Thread'),
('store_whatsapp', '081226696721'),
('qris_image', 'qris/qris-luxethread.png'),
('store_address', ''),
('shipping_fee_default', '15000'),
('store_instagram', ''),
('store_tagline', 'Wear Your Story');
```

---

## 7. Google Spreadsheet Schema

### Sheet: `ORDERS` (Tab 1)
| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| A | Order # | ORD-20260529-001 |
| B | Tanggal Order | 29/05/2026 14:30 |
| C | Nama Pemesan | string |
| D | No. HP | string |
| E | Email | string |
| F | Alamat Pengiriman | string |
| G | Kota | string |
| H | Provinsi | string |
| I | Kode Pos | string |
| J | Item Detail | JSON string / deskripsi |
| K | Subtotal | nominal |
| L | Ongkir | nominal |
| M | Total | nominal |
| N | Metode Bayar | QRIS |
| O | Status | pending/paid/dll |
| P | Konfirmasi Bayar | datetime |
| Q | Catatan | string |

### Sheet: `PRODUCTS` (Tab 2)
| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| A | ID Produk | |
| B | SKU | |
| C | Nama Produk | |
| D | Kategori | |
| E | Harga | |
| F | Stok | |
| G | Status | aktif/nonaktif |
| H | Total Terjual | auto-calculate |
| I | Update Terakhir | datetime |

### Sheet: `SUMMARY` (Tab 3)
- Total Pendapatan Bulan Ini
- Total Order Bulan Ini
- Produk Terlaris
- Grafik tren order (7 hari)

---

## 8. Alur Pengguna (User Flow)

### 8.1 Alur Belanja (Guest)
```
[Beranda] → [Katalog/Kategori] → [Detail Produk]
    ↓
[Pilih Ukuran & Warna] → [Tambah ke Keranjang]
    ↓
[Keranjang] → [Checkout Step 1: Data Pemesan]
    ↓
[Checkout Step 2: Alamat Pengiriman]
    ↓
[Checkout Step 3: Review Pesanan + QRIS]
    ↓
[Upload Bukti Bayar] → [Konfirmasi via WhatsApp]
    ↓
[Halaman Sukses + Nomor Order]
```

### 8.2 Alur Konfirmasi WhatsApp
Setelah pembeli klik "Konfirmasi via WhatsApp", sistem auto-generate pesan:
```
Halo Luxe Thread! 😊
Saya ingin konfirmasi pembayaran pesanan saya:

📦 No. Order: ORD-20260529-001
👤 Nama: [nama pemesan]
💰 Total: Rp [nominal]
💳 Metode: QRIS

Terlampir bukti pembayaran.
Mohon dikonfirmasi. Terima kasih!
```

### 8.3 Alur Admin
```
[Login Admin] → [Dashboard Overview]
    ↓
[Manajemen Produk] ← → [Tambah/Edit/Hapus Produk]
[Manajemen Pesanan] ← → [Update Status Pesanan]
[Laporan] ← → [Sync ke Google Sheets]
[Pengaturan Toko]
```

---

## 9. Halaman & Fitur Detail

### 9.1 Storefront (Public)

#### Beranda (`/`)
- Hero banner dengan CTA "Shop Now"
- Kategori unggulan (grid visual)
- Produk unggulan / new arrival
- Banner promosi
- Produk terlaris
- Footer dengan info toko

#### Katalog (`/shop`)
- Grid produk (3 kolom desktop, 2 kolom mobile)
- Filter: Kategori, Harga (range slider), Ukuran, Warna
- Sorting: Terbaru, Terlaris, Harga ↑↓
- Search real-time
- Pagination / infinite scroll
- Badge: "New", "Sale", "Habis"

#### Detail Produk (`/product/{slug}`)
- Galeri foto (thumbnail + zoom)
- Nama, harga, harga coret (diskon)
- Pilih ukuran (S/M/L/XL/XXL)
- Pilih warna (color swatch)
- Pilih qty
- Tombol "Tambah ke Keranjang" + "Beli Sekarang"
- Deskripsi produk (tab)
- Produk terkait

#### Keranjang (`/cart`)
- Daftar item + edit qty + hapus
- Ringkasan harga
- Tombol "Lanjut ke Checkout"

#### Checkout Step 1 — Data Pemesan (`/checkout/step-1`)
```
Form Fields:
├── Nama Lengkap *
├── Nomor HP/WhatsApp *
└── Email (opsional)
```

#### Checkout Step 2 — Alamat Pengiriman (`/checkout/step-2`)
```
Form Fields:
├── Alamat Lengkap *
├── Kota *
├── Provinsi *
├── Kode Pos *
└── Catatan untuk Kurir (opsional)
```

#### Checkout Step 3 — Review & Pembayaran (`/checkout/step-3`)
```
Konten:
├── Ringkasan Pesanan (item, qty, harga)
├── Data Pemesan (read-only, bisa edit)
├── Alamat Pengiriman (read-only, bisa edit)
├── Ringkasan Biaya:
│   ├── Subtotal
│   ├── Ongkos Kirim
│   └── Total
├── QRIS Payment:
│   ├── QR Code Image
│   ├── Nominal yang harus dibayar
│   └── Panduan pembayaran
├── Upload Bukti Bayar (opsional)
└── Tombol "Konfirmasi Pembayaran via WhatsApp"
```

#### Halaman Sukses (`/order/success/{order_number}`)
- Animasi sukses
- Nomor order
- Ringkasan pesanan
- Tombol "Lacak via WhatsApp"

### 9.2 Admin Dashboard (`/admin`)

#### Login Admin (`/admin/login`)
- Form email + password
- Remember me
- Proteksi brute force (throttle)

#### Dashboard Overview (`/admin/dashboard`)
- Cards: Total Order Hari Ini, Pendapatan Hari Ini, Order Pending, Stok Menipis
- Grafik order 7 hari terakhir
- Tabel pesanan terbaru (5 terakhir)
- Alert stok menipis

#### Manajemen Produk (`/admin/products`)
- Tabel produk dengan search + filter
- Tombol Tambah, Edit, Hapus (soft delete)
- Toggle aktif/nonaktif per produk
- Bulk action (aktifkan/nonaktifkan/hapus)

#### Form Tambah/Edit Produk (`/admin/products/create` | `/edit/{id}`)
```
Form Fields:
├── Nama Produk *
├── Kategori *
├── SKU (auto-generate / manual)
├── Harga *
├── Harga Coret (opsional)
├── Stok *
├── Berat (gram)
├── Ukuran Tersedia (checkbox: S,M,L,XL,XXL)
├── Warna Tersedia (color picker multi)
├── Foto Produk (multi-upload, max 5, thumbnail)
├── Deskripsi (rich text editor)
├── Produk Unggulan (toggle)
└── Status Aktif (toggle)
```

#### Manajemen Kategori (`/admin/categories`)
- CRUD kategori
- Drag & drop urutan

#### Manajemen Pesanan (`/admin/orders`)
- Tabel dengan filter status
- Detail pesanan (modal/page)
- Update status pesanan
- Lihat bukti bayar
- Tombol konfirmasi ke pembeli via WhatsApp

#### Laporan (`/admin/reports`)
- Filter periode
- Tabel rekap
- Tombol "Sync ke Google Sheets"
- Preview data yang akan di-sync

#### Pengaturan Toko (`/admin/settings`)
- Nama toko, tagline
- Nomor WhatsApp konfirmasi
- Update gambar QRIS
- Ongkos kirim default
- Info toko (alamat, Instagram)

---

## 10. API Endpoints

### Public
```
GET  /api/products              -- list produk (dengan filter/search)
GET  /api/products/{slug}       -- detail produk
GET  /api/categories            -- list kategori aktif
POST /api/cart/add              -- tambah ke keranjang
GET  /api/cart                  -- isi keranjang
PUT  /api/cart/{id}             -- update qty
DELETE /api/cart/{id}           -- hapus item
POST /api/checkout              -- proses checkout (simpan order)
POST /api/order/upload-proof    -- upload bukti bayar
GET  /api/order/{order_number}  -- cek status order
```

### Admin (Authenticated)
```
-- Dashboard
GET  /api/admin/dashboard/stats
GET  /api/admin/dashboard/chart

-- Products
GET    /api/admin/products
POST   /api/admin/products
PUT    /api/admin/products/{id}
DELETE /api/admin/products/{id}
POST   /api/admin/products/{id}/toggle-status

-- Orders
GET  /api/admin/orders
GET  /api/admin/orders/{id}
PUT  /api/admin/orders/{id}/status

-- Reports
POST /api/admin/reports/sync-sheets
```

---

## 11. Integrasi Google Sheets

### Setup
1. Buat Google Cloud Project
2. Enable Google Sheets API
3. Buat Service Account → download `credentials.json`
4. Share Spreadsheet ke email service account
5. Simpan `GOOGLE_SHEETS_ID` di `.env`

### Konfigurasi `.env`
```env
GOOGLE_SHEETS_CREDENTIALS=storage/app/google/credentials.json
GOOGLE_SHEETS_ID=your_spreadsheet_id_here
```

### Package Laravel
```bash
composer require google/apiclient:^2.0
```

### Trigger Sync
- Otomatis: setiap order baru → queue job `SyncOrderToSheets`
- Manual: dari halaman Laporan admin
- Batch: artisan command `php artisan sheets:sync`

---

## 12. Struktur Direktori Laravel

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── Public/
│   │   │   ├── HomeController.php
│   │   │   ├── ProductController.php
│   │   │   ├── CartController.php
│   │   │   └── CheckoutController.php
│   │   └── Admin/
│   │       ├── AuthController.php
│   │       ├── DashboardController.php
│   │       ├── ProductController.php
│   │       ├── OrderController.php
│   │       ├── CategoryController.php
│   │       ├── ReportController.php
│   │       └── SettingController.php
│   └── Middleware/
│       └── AdminAuthenticated.php
├── Models/
│   ├── Admin.php
│   ├── Product.php
│   ├── Category.php
│   ├── Order.php
│   ├── OrderItem.php
│   ├── CartSession.php
│   └── Setting.php
├── Services/
│   ├── CartService.php
│   ├── CheckoutService.php
│   ├── WhatsAppService.php
│   └── GoogleSheetsService.php
└── Jobs/
    └── SyncOrderToSheets.php

resources/views/
├── layouts/
│   ├── app.blade.php          -- layout storefront
│   └── admin.blade.php        -- layout admin
├── public/
│   ├── home.blade.php
│   ├── shop/
│   ├── product/
│   ├── cart.blade.php
│   └── checkout/
│       ├── step1.blade.php
│       ├── step2.blade.php
│       ├── step3.blade.php
│       └── success.blade.php
└── admin/
    ├── dashboard.blade.php
    ├── products/
    ├── orders/
    ├── categories/
    ├── reports/
    └── settings/
```

---

## 13. Keamanan

| Aspek | Implementasi |
|-------|-------------|
| Autentikasi Admin | Laravel Auth + bcrypt password |
| Session | Database driver + regenerate setelah login |
| CSRF | Token pada semua form POST |
| XSS | Blade auto-escaping + sanitasi input |
| SQL Injection | Eloquent ORM / Query Builder |
| Brute Force | `throttle:5,1` middleware pada login |
| File Upload | Validasi mime type + max size 2MB |
| Admin Route | Middleware `admin.auth` pada semua `/admin/*` |

---

## 14. Performa

- Cache produk & kategori (Redis/file driver, TTL 30 menit)
- Lazy loading gambar (native `loading="lazy"`)
- Kompresi gambar saat upload (Intervention Image)
- Queue untuk job sync Google Sheets
- Eager loading relasi Eloquent (N+1 prevention)

---

## 15. Deployment Checklist

```
□ Set APP_ENV=production, APP_DEBUG=false
□ Generate APP_KEY
□ Konfigurasi database MySQL production
□ Setup Google Sheets credentials
□ Set WHATSAPP_NUMBER di .env
□ php artisan migrate --seed
□ php artisan storage:link
□ php artisan config:cache
□ php artisan route:cache
□ php artisan view:cache
□ Setup cron: * * * * * php artisan schedule:run
□ Setup queue worker: php artisan queue:work
□ Test checkout flow end-to-end
□ Test WhatsApp redirect
□ Test Google Sheets sync
```

---

## 16. Versi Roadmap

| Versi | Fitur |
|-------|-------|
| **v1.0** *(sekarang)* | Katalog, Guest Checkout, QRIS, Admin Dashboard, Google Sheets |
| **v1.5** | Review produk, Wishlist, Notif email pembeli |
| **v2.0** | Multi-admin/role, Payment gateway otomatis, App mobile |

---

*Dokumen ini dibuat untuk keperluan pengembangan Luxe Thread Fashion Store. Revisi terakhir: 29 Mei 2026.*
