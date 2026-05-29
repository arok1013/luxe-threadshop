import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { useCart } from '@/Layouts/AppLayout';
import { useState, useEffect, useMemo } from 'react';

// === MOCK DATA ===
const heroSlides = [
    {
        id: 1,
        title: 'The Art of\nBeing You.',
        subtitle: 'NEW COLLECTION 2026',
        cta: 'Shop Now',
        href: '/shop',
        tag: 'Koleksi Terbaru',
        image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format&fit=crop&q=80',
    },
    {
        id: 2,
        title: 'Wear Your\nStory.',
        subtitle: 'SUMMER EDITORIAL',
        cta: 'Explore',
        href: '/shop?filter=new',
        tag: 'Summer Edit',
        image: 'https://images.unsplash.com/photo-1558171813-34f5e72c3f33?w=800&auto=format&fit=crop&q=80',
    },
];

// === PRODUCT CARD ===
function ProductCard({ product }) {
    const { addToCart } = useCart();

    const handleQuickAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const firstColor = product.colors?.[0];
        const colorHex = typeof firstColor === 'object' ? firstColor.hex : (firstColor || '#000000');
        const colorName = typeof firstColor === 'object' ? firstColor.name : 'Default';

        addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: 'M',
            color: colorHex,
            colorName: colorName,
            qty: 1,
            slug: product.slug,
        });
    };

    const formatPrice = (p) => `Rp ${p.toLocaleString('id-ID')}`;
    const badgeClass = product.badge === 'New' ? 'badge--new' : product.badge === 'Sale' ? 'badge--sale' : 'badge--hot';

    return (
        <Link href={`/product/${product.slug}`} className="block">
            <div className="product-card group">
                <div className="product-card__image">
                    {product.badge && <span className={`badge ${badgeClass}`}>{product.badge}</span>}
                    <img src={product.image} alt={product.name} loading="lazy" />
                    <div className="product-card__overlay">
                        <button
                            onClick={handleQuickAdd}
                            className="btn-primary btn-sm w-full"
                        >
                            + Keranjang
                        </button>
                    </div>
                </div>
                <div className="p-4">
                    <p className="text-gold text-[10px] font-body font-medium tracking-[0.15em] uppercase">{product.category}</p>
                    <h3 className="font-display text-lg text-white mt-1 mb-2">{product.name}</h3>
                    <div className="flex items-center gap-2">
                        <span className="font-body font-semibold text-white">{formatPrice(product.price)}</span>
                        {product.originalPrice && (
                            <span className="font-body text-sm text-silver line-through">{formatPrice(product.originalPrice)}</span>
                        )}
                    </div>
                    {product.colors && (
                        <div className="flex gap-1.5 mt-3">
                            {product.colors.map((c) => (
                                <span
                                    key={c.hex || c}
                                    className="w-4 h-4 rounded-full border border-iron transition-transform hover:scale-110 cursor-pointer"
                                    style={{ backgroundColor: c.hex || c }}
                                    title={c.name || c}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}

// === HERO SECTION ===
function HeroSection() {
    const [active, setActive] = useState(0);

    useEffect(() => {
        const t = setInterval(() => setActive(i => (i + 1) % heroSlides.length), 6000);
        return () => clearInterval(t);
    }, []);

    const slide = heroSlides[active];

    return (
        <section className="relative h-[88vh] min-h-[600px] max-h-[900px] overflow-hidden">
            {heroSlides.map((s, i) => (
                <div
                    key={s.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${i === active ? 'opacity-100' : 'opacity-0'}`}
                >
                    <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.3) 60%, rgba(10,10,10,0.6) 100%)' }} />
                </div>
            ))}

            <div className="relative z-10 h-full flex items-center">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 w-full">
                    <div className="max-w-xl animate-fade-in">
                        <p className="section-subtitle mb-4 tracking-[0.4em]">{slide.subtitle}</p>
                        <h1 className="font-display text-6xl md:text-8xl font-light text-white leading-none mb-6" style={{ lineHeight: '0.95' }}>
                            {slide.title.split('\n').map((line, i) => (
                                <span key={i} className="block">{line}</span>
                            ))}
                        </h1>
                        <p className="font-body text-silver text-base mb-8 leading-relaxed">
                            Temukan koleksi fashion editorial yang menggabungkan keanggunan dan gaya hidup modern.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href={slide.href} className="btn-primary btn-lg">
                                {slide.cta}
                            </Link>
                            <Link href="/shop?filter=new" className="btn-secondary btn-lg">
                                New Arrival
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Slide Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {heroSlides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setActive(i)}
                        className={`transition-all duration-300 rounded-full ${i === active ? 'w-8 h-2 bg-gold' : 'w-2 h-2 bg-white/40 hover:bg-white/60'}`}
                    />
                ))}
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-8 right-8 flex flex-col items-center gap-2 z-10">
                <span className="text-silver text-[9px] tracking-[0.3em] uppercase font-body" style={{ writingMode: 'vertical-lr' }}>Scroll</span>
                <div className="w-px h-12 bg-gradient-to-b from-gold to-transparent" />
            </div>
        </section>
    );
}

const normalizeProduct = (product) => ({
    ...product,
    originalPrice: product.originalPrice ?? product.original_price,
    images: product.images?.length ? product.images : [product.image].filter(Boolean),
    colors: product.colors || [],
    sizes: product.sizes || [],
});

// === WELCOME PAGE ===
export default function Welcome({ featuredProducts: dbFeaturedProducts = [], categories: dbCategories = [] }) {
    const [currentSlide, setCurrentSlide] = useState(0);

    const products = useMemo(() => dbFeaturedProducts.map(normalizeProduct).filter(p => p.is_active), [dbFeaturedProducts]);
    
    const featuredProducts = useMemo(() => {
        return products.filter(p => p.is_featured).slice(0, 6);
    }, [products]);

    const bestSellers = useMemo(() => {
        return products.slice(0, 4);
    }, [products]);

    const categories = useMemo(() => {
        const activeCategories = dbCategories.filter(c => c.is_active);
        const originalImages = {
            dress: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&auto=format&fit=crop&q=80',
            blouse: 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=400&auto=format&fit=crop&q=80',
            celana: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&auto=format&fit=crop&q=80',
            aksesoris: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400&auto=format&fit=crop&q=80',
            baju: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=400&auto=format&fit=crop&q=80',
            outer: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&auto=format&fit=crop&q=80',
        };
        return activeCategories.map(c => {
            const count = products.filter(p => p.category === c.slug).length;
            const img = originalImages[c.slug] || 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&auto=format&fit=crop&q=80';
            return {
                name: c.name,
                slug: c.slug,
                count: count,
                image: img
            };
        }).slice(0, 4);
    }, [products]);

    return (
        <AppLayout>
            <Head title="Luxe Thread — Wear Your Story" />

            {/* HERO */}
            <HeroSection />

            {/* CATEGORIES STRIP */}
            <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10">
                    <p className="section-subtitle mb-2 tracking-[0.4em]">Jelajahi</p>
                    <h2 className="section-title">Kategori Pilihan</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {categories.map((cat) => (
                        <Link
                            key={cat.slug}
                            href={`/shop?category=${cat.slug}`}
                            className="group relative overflow-hidden rounded-xl cursor-pointer"
                            style={{ aspectRatio: '3/4' }}
                        >
                            <img
                                src={cat.image}
                                alt={cat.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 transition-all duration-300 group-hover:bg-black/20" style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.1) 60%)' }} />
                            <div className="absolute bottom-4 left-4 right-4">
                                <h3 className="font-display text-xl text-white">{cat.name}</h3>
                                <p className="text-gold text-[10px] font-body tracking-widest uppercase mt-0.5">{cat.count} Items</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* FEATURED PRODUCTS */}
            <section className="py-16 bg-charcoal">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                        <div>
                            <p className="section-subtitle mb-2 tracking-[0.4em]">Pilihan Kami</p>
                            <h2 className="section-title">New Arrival</h2>
                        </div>
                        <Link href="/shop?filter=new" className="btn-secondary btn-sm">
                            Lihat Semua →
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {featuredProducts.map((product) => (
                            <div key={product.id} className="col-span-1">
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PROMO BANNER */}
            <section className="py-0 overflow-hidden relative" style={{ minHeight: '360px' }}>
                <img
                    src="https://images.unsplash.com/photo-1558171813-34f5e72c3f33?w=1400&auto=format&fit=crop&q=80"
                    alt="Promo Banner"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.6) 60%, rgba(10,10,10,0.2) 100%)' }} />
                <div className="relative z-10 flex items-center h-full min-h-[360px]">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 w-full py-16">
                        <div className="max-w-lg">
                            <span className="inline-block bg-gold text-obsidian text-[10px] font-bold tracking-[0.25em] uppercase px-3 py-1.5 rounded-full font-body mb-4">
                                Limited Time Offer
                            </span>
                            <h2 className="font-display text-5xl md:text-6xl text-white leading-tight mb-4">
                                Sale Up To <span className="text-gradient-gold">50% Off</span>
                            </h2>
                            <p className="text-silver font-body text-base mb-8 leading-relaxed">
                                Dapatkan koleksi premium pilihan dengan harga spesial. Penawaran terbatas!
                            </p>
                            <Link href="/shop?filter=sale" className="btn-primary btn-lg">
                                Belanja Sekarang
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* BEST SELLERS */}
            <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                    <div>
                        <p className="section-subtitle mb-2 tracking-[0.4em]">Favorit Pelanggan</p>
                        <h2 className="section-title">Best Sellers</h2>
                    </div>
                    <Link href="/shop?filter=best" className="btn-secondary btn-sm">Lihat Semua →</Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {bestSellers.map((product, idx) => (
                        <div key={product.id} className="relative">
                            {idx === 0 && (
                                <div className="absolute -top-3 -left-3 z-20 w-8 h-8 bg-gold text-obsidian rounded-full flex items-center justify-center text-xs font-bold font-body shadow-gold">
                                    #1
                                </div>
                            )}
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </section>

            {/* WHY CHOOSE US */}
            <section className="py-16 bg-charcoal" style={{ borderTop: '1px solid rgba(201,168,76,0.08)' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-12">
                        <p className="section-subtitle mb-2 tracking-[0.4em]">Mengapa Kami</p>
                        <h2 className="section-title">Pengalaman Belanja Premium</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { icon: '🛡️', title: 'Produk Terseleksi', desc: 'Setiap produk dikurasi untuk kualitas terbaik' },
                            { icon: '⚡', title: 'Checkout Cepat', desc: 'Proses pembelian selesai dalam 3 menit' },
                            { icon: '💳', title: 'QRIS Universal', desc: 'Bayar dari bank manapun dengan QR Code' },
                            { icon: '💬', title: 'Konfirmasi WA', desc: 'Notifikasi order langsung via WhatsApp' },
                        ].map((f) => (
                            <div key={f.title} className="text-center p-6 bg-graphite rounded-2xl border border-iron hover:border-gold-muted transition-colors duration-300 group">
                                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{f.icon}</div>
                                <h3 className="text-white font-body font-semibold text-sm tracking-wider uppercase mb-2">{f.title}</h3>
                                <p className="text-silver text-sm font-body leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </AppLayout>
    );
}
