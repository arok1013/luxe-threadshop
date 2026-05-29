# UI Design Document — LUXE THREAD
**Fashion E-Commerce Platform**
**Versi:** 1.0.0 · **Stack:** Laravel 13 · Blade · Tailwind CSS · Alpine.js

---

## 1. Design Vision & Aesthetic Direction

### Konsep
**"Dark Luxury Editorial"** — Terinspirasi majalah fashion high-end seperti Vogue dan Harper's Bazaar versi digital. Gabungan antara keanggunan gelap, tipografi editorial yang kuat, dan sentuhan emas/krem yang sophisticated.

### Mood & Tone
- Elegan tapi accessible
- Modern minimalis dengan aksen mewah
- Kontras tinggi untuk keterbacaan
- Fotografi produk sebagai hero visual

---

## 2. Design System

### 2.1 Color Palette

```css
/* === PRIMARY PALETTE === */
--color-obsidian:   #0A0A0A;   /* Background utama (sangat gelap) */
--color-charcoal:   #141414;   /* Card background */
--color-graphite:   #1E1E1E;   /* Surface elevated */
--color-iron:       #2A2A2A;   /* Border, divider */
--color-ash:        #3D3D3D;   /* Disabled state */

/* === ACCENT — GOLD === */
--color-gold:       #C9A84C;   /* Aksen utama — tombol, highlight */
--color-gold-light: #E2C97E;   /* Hover state gold */
--color-gold-pale:  #F5E8C0;   /* Text on dark dengan gold tint */
--color-gold-muted: #7A6330;   /* Gold subtle / badge background */

/* === TEXT === */
--color-white:      #FAFAFA;   /* Heading utama */
--color-cream:      #EDE8DE;   /* Body text */
--color-silver:     #A0A0A0;   /* Subtext, placeholder */
--color-dim:        #6B6B6B;   /* Caption, disabled text */

/* === FEEDBACK === */
--color-success:    #2ECC71;
--color-warning:    #F39C12;
--color-error:      #E74C3C;
--color-info:       #3498DB;

/* === SPECIAL === */
--color-gradient-gold: linear-gradient(135deg, #C9A84C 0%, #E2C97E 50%, #C9A84C 100%);
--color-gradient-dark: linear-gradient(180deg, #0A0A0A 0%, #141414 100%);
```

### 2.2 Typography

```css
/* Import Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=Jost:wght@300;400;500;600&family=Playfair+Display:wght@700&display=swap');

/* === FONT FAMILIES === */
--font-display:   'Cormorant Garamond', Georgia, serif;   /* Display heading */
--font-heading:   'Playfair Display', Georgia, serif;      /* Section heading */
--font-body:      'Jost', sans-serif;                      /* Body, UI text */
--font-mono:      'JetBrains Mono', monospace;             /* Code, order number */

/* === FONT SCALE === */
--text-xs:   0.75rem;    /* 12px */
--text-sm:   0.875rem;   /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg:   1.125rem;   /* 18px */
--text-xl:   1.25rem;    /* 20px */
--text-2xl:  1.5rem;     /* 24px */
--text-3xl:  1.875rem;   /* 30px */
--text-4xl:  2.25rem;    /* 36px */
--text-5xl:  3rem;       /* 48px */
--text-6xl:  4rem;       /* 64px */
--text-hero: 5.5rem;     /* 88px — hero headline */

/* === WEIGHT === */
--weight-light:   300;
--weight-regular: 400;
--weight-medium:  500;
--weight-semibold: 600;
--weight-bold:    700;
```

### 2.3 Spacing System (Tailwind)

```
4px  → space-1
8px  → space-2
12px → space-3
16px → space-4
24px → space-6
32px → space-8
48px → space-12
64px → space-16
96px → space-24
```

### 2.4 Border Radius

```css
--radius-sm:   4px;
--radius-md:   8px;
--radius-lg:   12px;
--radius-xl:   16px;
--radius-full: 9999px;   /* pill button */
```

### 2.5 Shadows & Elevation

```css
--shadow-sm:  0 1px 3px rgba(0,0,0,0.4);
--shadow-md:  0 4px 16px rgba(0,0,0,0.5);
--shadow-lg:  0 8px 32px rgba(0,0,0,0.6);
--shadow-gold: 0 0 20px rgba(201,168,76,0.3);
--shadow-glow: 0 0 40px rgba(201,168,76,0.15), 0 8px 32px rgba(0,0,0,0.6);
```

---

## 3. Component Library

### 3.1 Buttons

```html
<!-- PRIMARY — Gold Gradient -->
<button class="btn-primary">
  Beli Sekarang
</button>

<!-- Styling -->
.btn-primary {
  background: var(--color-gradient-gold);
  color: var(--color-obsidian);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 14px 32px;
  border-radius: var(--radius-full);
  border: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--shadow-gold);
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(201,168,76,0.5);
}

<!-- SECONDARY — Outline Gold -->
.btn-secondary {
  background: transparent;
  color: var(--color-gold);
  border: 1px solid var(--color-gold);
  /* same sizing as primary */
}
.btn-secondary:hover {
  background: rgba(201,168,76,0.1);
}

<!-- GHOST — Text only -->
.btn-ghost {
  background: transparent;
  color: var(--color-silver);
  border: none;
}
.btn-ghost:hover {
  color: var(--color-white);
}

<!-- DANGER -->
.btn-danger {
  background: var(--color-error);
  color: white;
}

<!-- SIZE VARIANTS -->
.btn-sm   { padding: 8px 20px; font-size: 0.75rem; }
.btn-md   { padding: 12px 28px; font-size: 0.875rem; }   /* default */
.btn-lg   { padding: 16px 40px; font-size: 1rem; }
.btn-full { width: 100%; }
```

### 3.2 Product Card

```html
<!-- Product Card Component -->
<div class="product-card group">
  <!-- Image Container -->
  <div class="product-card__image">
    <!-- Badge -->
    <span class="badge badge--new">New</span>        <!-- atau Sale, Habis -->
    <!-- Image -->
    <img src="..." alt="..." loading="lazy">
    <!-- Quick Action Overlay -->
    <div class="product-card__overlay">
      <button class="btn-cart-quick">
        <icon-bag /> Tambah ke Keranjang
      </button>
    </div>
  </div>
  <!-- Info -->
  <div class="product-card__info">
    <p class="product-card__category">Blouse</p>
    <h3 class="product-card__name">Silk Wrap Blouse</h3>
    <div class="product-card__price">
      <span class="price-current">Rp 285.000</span>
      <span class="price-original">Rp 350.000</span>
    </div>
    <!-- Color swatches -->
    <div class="product-card__colors">
      <span class="color-dot" style="--c: #000000" title="Hitam"></span>
      <span class="color-dot" style="--c: #F5F5DC" title="Krem"></span>
    </div>
  </div>
</div>

<!-- CSS -->
.product-card {
  background: var(--color-charcoal);
  border: 1px solid var(--color-iron);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all 0.4s ease;
  cursor: pointer;
}
.product-card:hover {
  border-color: var(--color-gold-muted);
  box-shadow: var(--shadow-glow);
  transform: translateY(-4px);
}
.product-card__image {
  position: relative;
  aspect-ratio: 3/4;
  overflow: hidden;
  background: var(--color-graphite);
}
.product-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}
.product-card:hover img {
  transform: scale(1.06);
}
.product-card__overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: flex-end;
  padding: 16px;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.product-card:hover .product-card__overlay {
  opacity: 1;
}
.product-card__category {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-gold);
}
.product-card__name {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 400;
  color: var(--color-white);
  margin: 4px 0 8px;
}
.price-current {
  font-weight: 600;
  color: var(--color-white);
  font-size: var(--text-lg);
}
.price-original {
  font-size: var(--text-sm);
  color: var(--color-silver);
  text-decoration: line-through;
  margin-left: 8px;
}
```

### 3.3 Badges

```css
.badge {
  display: inline-block;
  font-family: var(--font-body);
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
}
.badge--new    { background: var(--color-gold); color: var(--color-obsidian); }
.badge--sale   { background: var(--color-error); color: white; }
.badge--sold   { background: var(--color-graphite); color: var(--color-silver);
                 border: 1px solid var(--color-iron); }
.badge--hot    { background: #FF6B35; color: white; }
```

### 3.4 Form Inputs

```css
.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.form-label {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-cream);
  letter-spacing: 0.05em;
}
.form-label .required {
  color: var(--color-gold);
  margin-left: 2px;
}
.form-input {
  background: var(--color-graphite);
  border: 1px solid var(--color-iron);
  border-radius: var(--radius-md);
  color: var(--color-white);
  font-family: var(--font-body);
  font-size: var(--text-base);
  padding: 12px 16px;
  transition: all 0.2s ease;
  width: 100%;
}
.form-input::placeholder { color: var(--color-dim); }
.form-input:focus {
  outline: none;
  border-color: var(--color-gold);
  box-shadow: 0 0 0 3px rgba(201,168,76,0.15);
}
.form-input--error {
  border-color: var(--color-error);
}
.form-error {
  font-size: var(--text-xs);
  color: var(--color-error);
}
.form-help {
  font-size: var(--text-xs);
  color: var(--color-silver);
}
```

### 3.5 Step Progress Indicator (Checkout)

```html
<div class="checkout-steps">
  <div class="step step--done">
    <div class="step__circle"><icon-check /></div>
    <span>Data Pemesan</span>
  </div>
  <div class="step__line step__line--done"></div>
  <div class="step step--active">
    <div class="step__circle">2</div>
    <span>Alamat</span>
  </div>
  <div class="step__line"></div>
  <div class="step step--pending">
    <div class="step__circle">3</div>
    <span>Pembayaran</span>
  </div>
</div>

<!-- CSS -->
.checkout-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: 24px 0;
}
.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  position: relative;
}
.step__circle {
  width: 40px; height: 40px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.875rem; font-weight: 600;
  transition: all 0.3s ease;
}
.step--done .step__circle {
  background: var(--color-gold);
  color: var(--color-obsidian);
}
.step--active .step__circle {
  background: transparent;
  border: 2px solid var(--color-gold);
  color: var(--color-gold);
  box-shadow: var(--shadow-gold);
}
.step--pending .step__circle {
  background: var(--color-graphite);
  border: 1px solid var(--color-iron);
  color: var(--color-dim);
}
.step span {
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.step--done span, .step--active span { color: var(--color-gold); }
.step--pending span { color: var(--color-dim); }

.step__line {
  width: 80px; height: 1px;
  background: var(--color-iron);
  margin-bottom: 20px;
}
.step__line--done { background: var(--color-gold); }
```

### 3.6 Notification Toast

```css
.toast {
  position: fixed;
  bottom: 24px; right: 24px;
  background: var(--color-charcoal);
  border: 1px solid var(--color-iron);
  border-left: 3px solid var(--color-gold);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  display: flex; align-items: center; gap: 12px;
  box-shadow: var(--shadow-lg);
  transform: translateX(120%);
  transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
  z-index: 9999;
  max-width: 360px;
}
.toast--show { transform: translateX(0); }
.toast--success { border-left-color: var(--color-success); }
.toast--error   { border-left-color: var(--color-error); }
```

---

## 4. Layout — Storefront

### 4.1 Navigation Bar

```
┌──────────────────────────────────────────────────────────────────────┐
│  LUXE                                                     🔍  [Cart] │
│  THREAD   [Home] [Shop] [Kategori ▾] [New Arrival] [Sale]   ✕ (2)  │
└──────────────────────────────────────────────────────────────────────┘
```

**Spesifikasi:**
- Height: 72px desktop, 60px mobile
- Background: `rgba(10,10,10,0.95)` dengan `backdrop-filter: blur(12px)`
- Position: `sticky top-0 z-50`
- Logo: Font "Cormorant Garamond" bold, letter-spacing wide, warna gold
- Logo tagline dibawah: "WEAR YOUR STORY" — font Jost, xs, silver
- Border bottom: `1px solid rgba(201,168,76,0.15)`
- Cart icon: menampilkan badge qty dengan background gold

**Mobile Navigation:**
- Hamburger menu → slide-over drawer dari kiri
- Drawer background: `#0A0A0A`
- Item menu: ukuran besar, spasi lega

### 4.2 Hero Section (Beranda)

```
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│    [Gambar fashion model hitam putih, full bleed]                    │
│                                                                      │
│              N E W   C O L L E C T I O N                            │
│          ╔══════════════════════════════════╗                        │
│          ║   The Art of                     ║                        │
│          ║   Being You.                     ║                        │
│          ╚══════════════════════════════════╝                        │
│                                                                      │
│                 [ EXPLORE COLLECTION → ]                             │
│                                                                      │
│            ── ── Scroll to Discover ── ──                            │
└──────────────────────────────────────────────────────────────────────┘
```

**Spesifikasi:**
- Height: `100vh` (full screen)
- Background: gambar fashion gelap dengan overlay `linear-gradient(to right, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 100%)`
- Headline: Font "Cormorant Garamond", 72px desktop / 40px mobile, weight 300, italic
- Subeading: Font "Jost", xs, letter-spacing 0.3em, uppercase, gold
- CTA Button: `btn-primary` ukuran lg
- Animasi: teks fade-in dengan stagger delay menggunakan CSS animation
- Scroll indicator: animated bounce arrow

### 4.3 Kategori Grid

```
┌──────────────────────────────────────────────────────────────────────┐
│                   S H O P   B Y   C A T E G O R Y                   │
│                                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │          │  │          │  │          │  │          │            │
│  │ [Gambar] │  │ [Gambar] │  │ [Gambar] │  │ [Gambar] │            │
│  │          │  │          │  │          │  │          │            │
│  │  Dress   │  │  Blouse  │  │  Celana  │  │  Outer   │            │
│  │  24 item │  │  18 item │  │  32 item │  │  15 item │            │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘            │
└──────────────────────────────────────────────────────────────────────┘
```

**Spesifikasi:**
- Grid: 4 kolom desktop, 2 kolom mobile
- Card: aspect-ratio 1/1.2, hover scale + overlay nama
- Overlay: gradient dark bottom, nama kategori center dengan font display
- Counter item: font Jost xs, gold

### 4.4 Product Grid (Halaman Katalog)

```
┌───────────────────────────────────────────────────────────────────┐
│                                                                   │
│ [Filter Sidebar]     [Product Grid 3-col]                         │
│                                                                   │
│ Kategori             ┌────┐  ┌────┐  ┌────┐                      │
│ ● Semua              │    │  │    │  │    │                      │
│ ○ Dress    (24)      │ 1  │  │ 2  │  │ 3  │                      │
│ ○ Blouse   (18)      │    │  │    │  │    │                      │
│ ○ Celana   (32)      └────┘  └────┘  └────┘                      │
│                                                                   │
│ Harga                ┌────┐  ┌────┐  ┌────┐                      │
│ [──●────────] 500rb  │    │  │    │  │    │                      │
│                      │ 4  │  │ 5  │  │ 6  │                      │
│ Ukuran               │    │  │    │  │    │                      │
│ [S] [M] [L] [XL]     └────┘  └────┘  └────┘                      │
│                                                                   │
│ Warna                                                             │
│ ● ○ ○ ○ ○           [< Prev]  1  2  3  [Next >]                  │
└───────────────────────────────────────────────────────────────────┘
```

**Spesifikasi Desktop:**
- Sidebar filter: width 260px, sticky
- Product grid: 3 kolom dengan gap 20px
- Sort dropdown: top-right area grid

**Spesifikasi Mobile:**
- Filter: modal/bottom sheet, trigger tombol filter
- Grid: 2 kolom
- Sort: dropdown inline

### 4.5 Detail Produk

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ┌───────────────────┐   ┌────────────────────────────────────┐ │
│  │                   │   │ Atasan Fashion                      │ │
│  │   [Gambar Utama]  │   │                                     │ │
│  │                   │   │ Silk Wrap Blouse                    │ │
│  │                   │   │ ─────────────────────               │ │
│  └───────────────────┘   │ Rp 285.000                          │ │
│  [T1][T2][T3][T4]        │ ~~Rp 350.000~~  Hemat 18%           │ │
│                          │                                     │ │
│                          │ UKURAN                              │ │
│                          │ [S]  [M]  ●[L]  [XL]  [XXL]        │ │
│                          │                                     │ │
│                          │ WARNA                               │ │
│                          │ [■] [□] [■]                         │ │
│                          │                                     │ │
│                          │ QTY    [−] 1 [+]                    │ │
│                          │                                     │ │
│                          │ [+ Tambah ke Keranjang]             │ │
│                          │ [⚡ Beli Sekarang]                   │ │
│                          │                                     │ │
│                          │ 📦 Estimasi tiba 2-4 hari kerja     │ │
│                          └────────────────────────────────────┘ │
│                                                                  │
│ [ DESKRIPSI ] [ DETAIL & PERAWATAN ]                             │
│ ─────────────────────────────────────────────────────────────── │
│ [Produk Terkait]                                                 │
└──────────────────────────────────────────────────────────────────┘
```

### 4.6 Cart Page

```
┌──────────────────────────────────────────────────────────────────┐
│  KERANJANG BELANJA                              3 Item            │
│  ──────────────────────────────────────────────────────          │
│  ┌──────────────────────────────────────────────────────┐        │
│  │ [Thumb] │ Silk Wrap Blouse · Ukuran: L · Hitam        │        │
│  │         │ Rp 285.000                [−][1][+]  [🗑]  │        │
│  └──────────────────────────────────────────────────────┘        │
│  ┌──────────────────────────────────────────────────────┐        │
│  │ [Thumb] │ Midi Pleated Skirt · M · Krem              │        │
│  │         │ Rp 215.000                [−][2][+]  [🗑]  │        │
│  └──────────────────────────────────────────────────────┘        │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                         Subtotal: Rp 715.000     │
│                                         Ongkir:   Rp  15.000     │
│                                         ─────────────────────    │
│                                         TOTAL:   Rp 730.000      │
│                                                                  │
│                              [← Lanjut Belanja] [CHECKOUT →]     │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. Layout — Checkout Pages

### 5.1 Checkout Step 1 — Data Pemesan

```
┌───────────────────────────────────────────────────────────────┐
│   [Step 1 ●] ──────── [Step 2] ──────── [Step 3]             │
│   Data Pemesan          Alamat           Pembayaran           │
│                                                               │
│  ┌────────────────────────────┐  ┌─────────────────────────┐ │
│  │ DATA PEMESAN               │  │ RINGKASAN PESANAN        │ │
│  │ ─────────────────────────  │  │ ──────────────────────── │ │
│  │                            │  │ Silk Wrap Blouse  x1     │ │
│  │ Nama Lengkap *             │  │ Ukuran: L · Hitam        │ │
│  │ [______________________]   │  │              Rp 285.000  │ │
│  │                            │  │                          │ │
│  │ Nomor HP/WhatsApp *        │  │ Midi Skirt        x2     │ │
│  │ [______________________]   │  │ Ukuran: M · Krem         │ │
│  │ ℹ️ Untuk konfirmasi order   │  │              Rp 430.000  │ │
│  │                            │  │                          │ │
│  │ Email                      │  │ ─────────────────────── │ │
│  │ [______________________]   │  │ Subtotal     Rp 715.000  │ │
│  │ (opsional)                 │  │ Ongkir        Rp 15.000  │ │
│  │                            │  │ ─────────────────────── │ │
│  │         [LANJUT →]         │  │ TOTAL        Rp 730.000  │ │
│  └────────────────────────────┘  └─────────────────────────┘ │
└───────────────────────────────────────────────────────────────┘
```

### 5.2 Checkout Step 2 — Alamat Pengiriman

```
┌────────────────────────────────────────────────────────────────┐
│   [Step 1 ✓] ──────── [Step 2 ●] ──────── [Step 3]            │
│                                                                │
│  ┌─────────────────────────────┐  ┌──────────────────────────┐│
│  │ ALAMAT PENGIRIMAN           │  │ RINGKASAN (collapsed)    ││
│  │ ──────────────────────────  │  │ Total: Rp 730.000        ││
│  │                             │  └──────────────────────────┘│
│  │ Alamat Lengkap *            │                              │
│  │ [__________________________]│                              │
│  │ [__________________________]│                              │
│  │                             │                              │
│  │ Kota *          Provinsi *  │                              │
│  │ [____________][____________]│                              │
│  │                             │                              │
│  │ Kode Pos *                  │                              │
│  │ [____________________]      │                              │
│  │                             │                              │
│  │ Catatan untuk Kurir         │                              │
│  │ [__________________________]│                              │
│  │ (opsional)                  │                              │
│  │                             │                              │
│  │ [← Kembali]   [LANJUT →]   │                              │
│  └─────────────────────────────┘                              │
└────────────────────────────────────────────────────────────────┘
```

### 5.3 Checkout Step 3 — Review & Pembayaran

```
┌─────────────────────────────────────────────────────────────────┐
│   [Step 1 ✓] ──────── [Step 2 ✓] ──────── [Step 3 ●]           │
│                                                                 │
│  ┌──────────────────────────┐  ┌─────────────────────────────┐ │
│  │ REVIEW PESANAN           │  │ PEMBAYARAN                  │ │
│  │ ─────────────────────    │  │ ──────────────────────────  │ │
│  │ 👤 Data Pemesan [edit]   │  │                             │ │
│  │ Siti Aminah              │  │ Bayar via QRIS              │ │
│  │ 081234567890             │  │                             │ │
│  │                          │  │   ┌──────────────────┐      │ │
│  │ 📍 Alamat Pengiriman     │  │   │                  │      │ │
│  │ [edit]                   │  │   │   [QR CODE IMG]  │      │ │
│  │ Jl. Melati No. 12        │  │   │                  │      │ │
│  │ Jember, Jawa Timur 68132 │  │   └──────────────────┘      │ │
│  │                          │  │                             │ │
│  │ 📦 Pesanan               │  │  Total Pembayaran:          │ │
│  │ ─────────────────        │  │  Rp 730.000                 │ │
│  │ Silk Wrap Blouse  x1     │  │                             │ │
│  │                285.000   │  │  Panduan:                   │ │
│  │ Midi Skirt Pleated x2    │  │  1. Buka app e-wallet/m-banking│
│  │                430.000   │  │  2. Scan QR Code di atas    │ │
│  │ ─────────────────        │  │  3. Masukkan nominal tepat  │ │
│  │ Subtotal       715.000   │  │  4. Konfirmasi pembayaran   │ │
│  │ Ongkir          15.000   │  │                             │ │
│  │ ─────────────────        │  │  ┌──────────────────────┐   │ │
│  │ TOTAL          730.000   │  │  │ Upload Bukti Bayar    │   │ │
│  │                          │  │  │ [Pilih Foto]         │   │ │
│  │                          │  │  └──────────────────────┘   │ │
│  │                          │  │                             │ │
│  │                          │  │  [📱 Konfirmasi via WA]     │ │
│  └──────────────────────────┘  └─────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 5.4 Halaman Sukses

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│                    ╔═══════════════════╗                        │
│                    ║      ✓            ║                        │
│                    ║  Pesanan Masuk!   ║                        │
│                    ╚═══════════════════╝                        │
│                                                                 │
│              No. Pesanan: ORD-20260529-001                      │
│                                                                 │
│   Tim kami akan segera memproses pesanan Anda setelah          │
│   pembayaran dikonfirmasi.                                      │
│                                                                 │
│              ┌───────────────────────────┐                      │
│              │  Silk Wrap Blouse    x1   │                      │
│              │  Midi Pleated Skirt  x2   │                      │
│              │  ─────────────────────── │                      │
│              │  Total: Rp 730.000        │                      │
│              └───────────────────────────┘                      │
│                                                                 │
│         [📱 Konfirmasi via WhatsApp]  [🛍 Belanja Lagi]        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Layout — Admin Dashboard

### 6.1 Login Admin

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│         [Motif geometris gold halus sebagai background]         │
│                                                                 │
│              ╔══════════════════════════════╗                   │
│              ║                              ║                   │
│              ║   LUXE THREAD               ║                   │
│              ║   Admin Panel               ║                   │
│              ║   ─────────────────────     ║                   │
│              ║   Email                     ║                   │
│              ║   [_____________________]   ║                   │
│              ║                             ║                   │
│              ║   Password                  ║                   │
│              ║   [_____________________]   ║                   │
│              ║                             ║                   │
│              ║   □ Ingat saya              ║                   │
│              ║                             ║                   │
│              ║   [       MASUK       ]     ║                   │
│              ║                             ║                   │
│              ╚══════════════════════════════╝                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Spesifikasi:**
- Background: dark dengan subtle gold geometric pattern (CSS pattern)
- Card: glass-morphism effect (`backdrop-filter: blur(20px)`, semi-transparent border)
- Card width: max 400px
- Animasi: card fade-in + slide-up on load

### 6.2 Admin Sidebar

```
┌─────────────────────────────────────────────────────────────────┐
│ ┌───────────┐  ┌─────────────────────────────────────────────┐  │
│ │           │  │                                             │  │
│ │  LUXE     │  │  [Main Content Area]                        │  │
│ │  THREAD   │  │                                             │  │
│ │  ────     │  │                                             │  │
│ │  Admin    │  │                                             │  │
│ │           │  │                                             │  │
│ │  ──────── │  │                                             │  │
│ │  MENU     │  │                                             │  │
│ │           │  │                                             │  │
│ │ 📊 Dasbor │  │                                             │  │
│ │           │  │                                             │  │
│ │ KATALOG   │  │                                             │  │
│ │ 👕 Produk │  │                                             │  │
│ │ 📁 Kat.   │  │                                             │  │
│ │           │  │                                             │  │
│ │ PENJUALAN │  │                                             │  │
│ │ 📦 Pesanan│  │                                             │  │
│ │ 📈 Laporan│  │                                             │  │
│ │           │  │                                             │  │
│ │ SISTEM    │  │                                             │  │
│ │ ⚙ Setting │  │                                             │  │
│ │           │  │                                             │  │
│ │ [Logout]  │  │                                             │  │
│ └───────────┘  └─────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**Spesifikasi Sidebar:**
- Width: 240px desktop, collapse ke 60px mobile
- Background: `#0A0A0A` dengan border-right: `1px solid #1E1E1E`
- Active item: background `rgba(201,168,76,0.1)`, left border `3px solid gold`
- Hover item: background `rgba(255,255,255,0.03)`
- Font: Jost, 0.875rem, letter-spacing

**Admin Top Bar:**
- Height: 60px
- Background: charcoal dengan bottom border subtle
- Konten: breadcrumb kiri, notifikasi + avatar admin kanan

### 6.3 Dashboard Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  Dashboard                              29 Mei 2026, 14:30      │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ 📦 Order │  │ 💰 Revenue│  │⏳ Pending│  │⚠ Low Stk│       │
│  │  Hari Ini│  │ Hari Ini  │  │          │  │          │       │
│  │          │  │           │  │          │  │          │       │
│  │    12    │  │  2.4 Juta │  │    3     │  │    5     │       │
│  │ ↑ 8%     │  │ ↑ 12%     │  │ perlu    │  │ produk   │       │
│  │ vs kemarin│  │ vs kemarin│  │ konfirm  │  │          │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                 │
│  ┌───────────────────────────────┐  ┌──────────────────────────┐│
│  │ Order 7 Hari Terakhir         │  │ Pesanan Terbaru          ││
│  │                               │  │ ────────────────────      ││
│  │  [Line Chart]                 │  │ ORD-001 · Rp 285rb       ││
│  │                               │  │ ● pending · 5 mnt lalu   ││
│  │                               │  │                          ││
│  │                               │  │ ORD-002 · Rp 730rb       ││
│  └───────────────────────────────┘  │ ● paid · 1 jam lalu      ││
│                                     │                          ││
│  ┌───────────────────────────────┐  │ ORD-003 · Rp 195rb       ││
│  │ Produk Stok Menipis           │  │ ● processing             ││
│  │ ─────────────────────         │  │                          ││
│  │ Midi Pleated Skirt  [Stok: 2] │  │ [Lihat Semua →]          ││
│  │ Oversized Tee       [Stok: 1] │  └──────────────────────────┘│
│  └───────────────────────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
```

**Spesifikasi Stats Card:**
- Background: charcoal dengan subtle gradient
- Border top: 3px gold untuk card utama
- Icon: background gold-muted circle
- Angka: font Cormorant Garamond, 32px
- Perubahan: green untuk positif, red untuk negatif

### 6.4 Form Tambah/Edit Produk

```
┌─────────────────────────────────────────────────────────────────┐
│  Produk / Tambah Produk Baru                                    │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  ┌───────────────────────────────┐  ┌───────────────────────┐   │
│  │ INFORMASI PRODUK              │  │ FOTO PRODUK            │   │
│  │ ───────────────────────────── │  │ ──────────────────     │   │
│  │ Nama Produk *                 │  │                        │   │
│  │ [___________________________] │  │  ┌─────┐ ┌─────┐      │   │
│  │                               │  │  │     │ │  +  │      │   │
│  │ Kategori *                    │  │  │img  │ │     │      │   │
│  │ [Pilih Kategori        ▾]     │  │  └─────┘ └─────┘      │   │
│  │                               │  │                        │   │
│  │ SKU                           │  │  Drag & Drop atau      │   │
│  │ [___________________________] │  │  Klik untuk Upload     │   │
│  │                               │  │  Max 5 foto, 2MB/foto  │   │
│  │ Harga *          Harga Coret  │  │                        │   │
│  │ [Rp ____________][Rp _______] │  │  Thumbnail:            │   │
│  │                               │  │  [●] Foto 1            │   │
│  │ Stok *           Berat (gram) │  │  [ ] Foto 2            │   │
│  │ [__________]     [__________] │  └───────────────────────┘   │
│  │                               │                              │
│  │ Ukuran Tersedia               │  ┌───────────────────────┐   │
│  │ [✓S] [✓M] [✓L] [✓XL] [□XXL]  │  │ PUBLISH               │   │
│  │                               │  │ ──────────────────     │   │
│  │ Warna Tersedia                │  │ Status: [Aktif    ▾]   │   │
│  │ [+] Tambah Warna              │  │ Unggulan: [●] Ya       │   │
│  │ [■ Hitam] [□ Putih] [× Hapus] │  │                        │   │
│  │                               │  │ [Simpan Draft]         │   │
│  │ Deskripsi                     │  │ [● Terbitkan Produk]   │   │
│  │ [Rich Text Editor ___________ │  └───────────────────────┘   │
│  │  ___________________________] │                              │
│  └───────────────────────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
```

### 6.5 Manajemen Pesanan

```
┌─────────────────────────────────────────────────────────────────┐
│  Pesanan                                                        │
│  ─────────────────────────────────────────────────────────────  │
│  [Semua] [Pending] [Paid] [Processing] [Shipped] [Delivered]    │
│          (3)       (8)    (5)          (12)       (45)          │
│                                                                 │
│  [🔍 Cari pesanan...]  [Periode ▾]   [Export ▾]   [Sync Sheets]│
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ # Order     │ Pemesan      │ Total     │ Status   │ Aksi  │  │
│  │─────────────────────────────────────────────────────────  │  │
│  │ ORD-001     │ Siti A.      │ Rp 730rb  │ ●Pending │ [•••] │  │
│  │ 29/05 14:30 │ 0812xxxxxx   │           │          │       │  │
│  │─────────────────────────────────────────────────────────  │  │
│  │ ORD-002     │ Budi S.      │ Rp 285rb  │ ●Paid    │ [•••] │  │
│  │ 29/05 13:00 │ 0813xxxxxx   │           │          │       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Menampilkan 1–20 dari 73 pesanan                [< 1 2 3 >]    │
└─────────────────────────────────────────────────────────────────┘
```

**Status Badge Colors:**
- `pending` → amber/orange dot
- `paid` → blue dot
- `processing` → purple dot
- `shipped` → teal dot
- `delivered` → green dot
- `cancelled` → red dot

---

## 7. Microinteractions & Animasi

### 7.1 Page Load
```css
/* Stagger reveal untuk product cards */
.product-card {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeSlideUp 0.5s ease forwards;
}
.product-card:nth-child(1) { animation-delay: 0.05s; }
.product-card:nth-child(2) { animation-delay: 0.10s; }
.product-card:nth-child(3) { animation-delay: 0.15s; }
/* dst... */

@keyframes fadeSlideUp {
  to { opacity: 1; transform: translateY(0); }
}
```

### 7.2 Add to Cart
- Tombol shake animation 0.3s
- Item "fly" menuju cart icon (animasi partikel)
- Cart badge bounce

### 7.3 Checkout Progress
- Step circle: pulse animation saat aktif
- Transisi antar step: slide dari kanan

### 7.4 Form Validation
- Input shake animation saat error
- Green checkmark muncul saat valid
- Error message slide-down

### 7.5 Loading States
- Skeleton loader untuk product grid
- Spinner gold untuk tombol submit
- Progress bar di top page (Nprogress style)

---

## 8. Responsif (Breakpoints)

| Breakpoint | Min Width | Layout |
|------------|-----------|--------|
| Mobile     | 0px       | 1 col produk, hamburger nav, stack form |
| Tablet     | 768px     | 2 col produk, sidebar collapsible |
| Desktop    | 1024px    | 3 col produk, sidebar visible, 2-col checkout |
| Wide       | 1280px    | Konten max-width 1200px, centered |

---

## 9. Dark Mode Notes

Website ini **secara eksklusif dark theme** — tidak ada light mode. Ini sesuai branding luxury fashion yang elegan. Pastikan:
- Semua gambar produk punya background putih/terang agar kontras
- Icon menggunakan stroke/outline style untuk keterbacaan
- Teks body minimum ukuran 14px untuk keterbacaan di dark background

---

## 10. Aksesibilitas

- Contrast ratio minimum 4.5:1 untuk body text (WCAG AA)
- Focus indicator visible (ring gold pada semua interactive element)
- Alt text pada semua gambar produk
- Form label terikat dengan input (for/id)
- Keyboard navigation pada semua interactive element
- ARIA labels pada tombol ikon

---

## 11. Asset & Icon System

**Icons:** Heroicons atau Lucide Icons (stroke, 24px default)
**Illustrations:** Tidak diperlukan — foto produk sebagai visual utama
**Logo:** Text-based, font Cormorant Garamond + tagline Jost
**Loading:** Custom CSS spinner (rotating gold ring)
**Empty States:** Simple illustration SVG inline + teks deskriptif

---

## 12. Google Spreadsheet Template

### Struktur File
- **Nama File:** `Luxe Thread — Data Toko`
- **Tab 1:** `📦 ORDERS`
- **Tab 2:** `👕 PRODUCTS`
- **Tab 3:** `📊 SUMMARY`
- **Tab 4:** `📋 SETTINGS`

### Tab ORDERS — Styling
- Baris header: background `#1a1a2e`, teks putih bold, freeze row 1
- Baris ganjil: background `#f8f9fa`
- Kolom Status: conditional formatting:
  - "pending" → background orange muda
  - "paid" → background biru muda
  - "delivered" → background hijau muda
  - "cancelled" → background merah muda
- Total column: format currency Rupiah
- Auto filter aktif di semua kolom

### Tab PRODUCTS — Styling
- Header beku, filter aktif
- Kolom Stok: conditional formatting:
  - 0 → merah (habis)
  - 1-5 → kuning (menipis)
  - >5 → hijau (aman)

### Tab SUMMARY — Formula
```
Total Revenue Bulan Ini:
=SUMPRODUCT((MONTH(ORDERS!B2:B1000)=MONTH(TODAY()))*(YEAR(ORDERS!B2:B1000)=YEAR(TODAY()))*(ORDERS!M2:M1000))

Total Order Bulan Ini:
=COUNTIFS(ORDERS!B2:B1000,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1))

Top 5 Produk Terlaris:
=QUERY(ORDERS!J2:M1000,"SELECT J, SUM(K) GROUP BY J ORDER BY SUM(K) DESC LIMIT 5 LABEL SUM(K) 'Total'")
```

---

*Dokumen UI ini adalah panduan komprehensif untuk implementasi Luxe Thread Fashion Store. Setiap komponen, layout, dan interaksi telah dirancang untuk memberikan pengalaman belanja premium yang konsisten di semua perangkat.*

*Revisi: 29 Mei 2026 · Dibuat untuk Laravel 13 + Tailwind CSS*
