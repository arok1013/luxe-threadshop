import { Head, Link, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { useCart } from '@/Layouts/AppLayout';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const normalizeProduct = (product) => ({
    ...product,
    originalPrice: product.originalPrice ?? product.original_price,
    images: product.images?.length ? product.images : [product.image].filter(Boolean),
    colors: product.colors || [],
    sizes: product.sizes || [],
});

// === PRODUCT CARD ===
function ProductCard({ product }) {
    const { addToCart } = useCart();
    const isOutOfStock = product.stock === 0;

    const handleQuickAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isOutOfStock) return;
        
        const firstColor = product.colors?.[0];
        const colorHex = typeof firstColor === 'object' ? firstColor.hex : (firstColor || '#000000');
        const colorName = typeof firstColor === 'object' ? firstColor.name : 'Default';

        addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: product.sizes?.[0] || 'M',
            color: colorHex,
            colorName: colorName,
            qty: 1,
            slug: product.slug,
        });
    };

    const fmt = (p) => `Rp ${p.toLocaleString('id-ID')}`;
    const badgeClass = product.badge === 'New' ? 'badge--new' : product.badge === 'Sale' ? 'badge--sale' : '';
    const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

    return (
        <Link href={`/product/${product.slug}`} className="block group">
            <div className="product-card">
                <div className="product-card__image">
                    {isOutOfStock ? <span className="badge badge--sold">Habis</span> : product.badge && <span className={`badge ${badgeClass}`}>{product.badge}</span>}
                    {discount > 0 && !isOutOfStock && (
                        <span className="absolute top-3 right-3 z-10 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded font-body">-{discount}%</span>
                    )}
                    <img src={product.image} alt={product.name} loading="lazy" className={isOutOfStock ? 'opacity-60 grayscale' : ''} />
                    {!isOutOfStock && (
                        <div className="product-card__overlay">
                            <button onClick={handleQuickAdd} className="btn-primary btn-sm w-full">+ Keranjang</button>
                        </div>
                    )}
                </div>
                <div className="p-4">
                    <p className="text-gold text-[10px] font-body font-medium tracking-[0.15em] uppercase">{product.category}</p>
                    <h3 className="font-display text-base sm:text-lg text-white mt-0.5 mb-1.5 leading-tight">{product.name}</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-body font-semibold text-sm ${isOutOfStock ? 'text-dim' : 'text-white'}`}>{fmt(product.price)}</span>
                        {product.originalPrice && <span className="font-body text-xs text-silver line-through">{fmt(product.originalPrice)}</span>}
                    </div>
                    {product.colors && (
                        <div className="flex gap-1.5 mt-2">
                            {product.colors.slice(0, 4).map((c) => (
                                <span key={c.hex || c} className="w-3.5 h-3.5 rounded-full border border-iron hover:scale-110 transition-transform" style={{ backgroundColor: c.hex || c }} />
                            ))}
                            {product.colors.length > 4 && <span className="text-dim text-[10px] font-body leading-3.5">+{product.colors.length - 4}</span>}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}

// === FILTER SIDEBAR ===
function FilterSidebar({ filters, onChange, onReset, categories }) {
    const { category, minPrice, maxPrice, sizes: selSizes, sort } = filters;

    const toggle = (key, val) => {
        const arr = filters[key] || [];
        onChange(key, arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);
    };

    return (
        <div className="bg-charcoal border border-iron rounded-2xl p-6 sticky top-24">
            <div className="flex items-center justify-between mb-5">
                <h3 className="text-white font-body font-semibold text-sm tracking-widest uppercase">Filter</h3>
                <button onClick={onReset} className="text-gold text-xs font-body hover:text-gold-light transition-colors">Reset</button>
            </div>

            {/* Category */}
            <div className="mb-6">
                <p className="text-silver text-xs font-body tracking-widest uppercase mb-3">Kategori</p>
                <div className="flex flex-col gap-2">
                    {categories.map(c => (
                        <button
                            key={c.value}
                            onClick={() => onChange('category', c.value)}
                            className={`text-left text-sm font-body py-1.5 px-3 rounded-lg transition-all duration-200 ${category === c.value ? 'bg-gold text-obsidian font-semibold' : 'text-silver hover:text-white hover:bg-graphite'}`}
                        >
                            {c.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Price */}
            <div className="mb-6">
                <p className="text-silver text-xs font-body tracking-widest uppercase mb-3">Harga</p>
                <div className="space-y-2">
                    {[
                        { label: 'Semua', min: 0, max: Infinity },
                        { label: '< Rp 200.000', min: 0, max: 200000 },
                        { label: 'Rp 200.000 – 400.000', min: 200000, max: 400000 },
                        { label: 'Rp 400.000 – 600.000', min: 400000, max: 600000 },
                        { label: '> Rp 600.000', min: 600000, max: Infinity },
                    ].map(p => (
                        <button
                            key={p.label}
                            onClick={() => { onChange('minPrice', p.min); onChange('maxPrice', p.max); }}
                            className={`w-full text-left text-sm font-body py-1.5 px-3 rounded-lg transition-all duration-200 ${minPrice === p.min && maxPrice === p.max ? 'bg-gold text-obsidian font-semibold' : 'text-silver hover:text-white hover:bg-graphite'}`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sizes */}
            <div className="mb-6">
                <p className="text-silver text-xs font-body tracking-widest uppercase mb-3">Ukuran</p>
                <div className="flex flex-wrap gap-2">
                    {SIZES.map(s => (
                        <button
                            key={s}
                            onClick={() => toggle('sizes', s)}
                            className={`w-10 h-10 rounded-lg text-sm font-body font-medium transition-all duration-200 border ${selSizes?.includes(s) ? 'bg-gold border-gold text-obsidian' : 'border-iron text-silver hover:border-gold hover:text-gold bg-graphite'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sort */}
            <div>
                <p className="text-silver text-xs font-body tracking-widest uppercase mb-3">Urutkan</p>
                <select
                    value={sort}
                    onChange={e => onChange('sort', e.target.value)}
                    className="form-input text-sm"
                >
                    <option value="newest">Terbaru</option>
                    <option value="price_asc">Harga Terendah</option>
                    <option value="price_desc">Harga Tertinggi</option>
                    <option value="popular">Terpopuler</option>
                </select>
            </div>
        </div>
    );
}

export default function ShopIndex({ dbProducts = [], dbCategories = [] }) {
    const products = useMemo(() => dbProducts.map(normalizeProduct).filter(p => p.is_active), [dbProducts]);
    const activeCategories = useMemo(() => dbCategories.filter(c => c.is_active), [dbCategories]);
    const categoriesList = useMemo(() => [
        { label: 'Semua', value: '' },
        ...activeCategories.map(c => ({ label: c.name, value: c.slug }))
    ], [activeCategories]);

    const [filters, setFilters] = useState({
        category: '',
        minPrice: 0,
        maxPrice: Infinity,
        sizes: [],
        sort: 'newest',
        search: '',
    });
    const [showMobileFilter, setShowMobileFilter] = useState(false);

    const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val }));
    const resetFilters = () => setFilters({ category: '', minPrice: 0, maxPrice: Infinity, sizes: [], sort: 'newest', search: '' });

    const filtered = useMemo(() => {
        let items = [...products];
        if (filters.category) items = items.filter(p => p.category === filters.category);
        if (filters.minPrice > 0) items = items.filter(p => p.price >= filters.minPrice);
        if (filters.maxPrice < Infinity) items = items.filter(p => p.price <= filters.maxPrice);
        if (filters.sizes?.length) items = items.filter(p => filters.sizes.some(s => p.sizes?.includes(s)));
        if (filters.search) items = items.filter(p => p.name.toLowerCase().includes(filters.search.toLowerCase()));
        if (filters.sort === 'price_asc') items.sort((a, b) => a.price - b.price);
        else if (filters.sort === 'price_desc') items.sort((a, b) => b.price - a.price);
        return items;
    }, [filters, products]);

    return (
        <AppLayout>
            <Head title="Shop — Luxe Thread" />

            {/* HEADER */}
            <div className="py-12 text-center bg-charcoal" style={{ borderBottom: '1px solid rgba(201,168,76,0.1)' }}>
                <p className="section-subtitle mb-2 tracking-[0.4em]">Koleksi Kami</p>
                <h1 className="section-title">All Products</h1>
                <p className="text-silver text-sm font-body mt-3">{filtered.length} produk ditemukan</p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
                {/* Mobile filter toggle */}
                <div className="lg:hidden mb-6 flex gap-3">
                    <input
                        type="text"
                        placeholder="Cari produk..."
                        value={filters.search}
                        onChange={e => setFilter('search', e.target.value)}
                        className="form-input flex-1 text-sm"
                    />
                    <button onClick={() => setShowMobileFilter(!showMobileFilter)} className="btn-secondary btn-sm whitespace-nowrap">
                        {showMobileFilter ? 'Tutup' : '⚙ Filter'}
                    </button>
                </div>

                {/* Mobile filter panel */}
                {showMobileFilter && (
                    <div className="lg:hidden mb-6">
                        <FilterSidebar filters={filters} onChange={setFilter} onReset={resetFilters} categories={categoriesList} />
                    </div>
                )}

                <div className="flex gap-8">
                    {/* Sidebar — Desktop */}
                    <div className="hidden lg:block w-64 shrink-0">
                        <div className="mb-4">
                            <input
                                type="text"
                                placeholder="Cari produk..."
                                value={filters.search}
                                onChange={e => setFilter('search', e.target.value)}
                                className="form-input text-sm"
                            />
                        </div>
                        <FilterSidebar filters={filters} onChange={setFilter} onReset={resetFilters} categories={categoriesList} />
                    </div>

                    {/* Product Grid */}
                    <div className="flex-1">
                        {/* Category Pills */}
                        <div className="hidden lg:flex gap-2 flex-wrap mb-6">
                            {categoriesList.map(c => (
                                <button
                                    key={c.value}
                                    onClick={() => setFilter('category', c.value)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-body font-medium tracking-widest uppercase transition-all duration-200 ${filters.category === c.value ? 'bg-gold text-obsidian' : 'border border-iron text-silver hover:border-gold hover:text-gold'}`}
                                >
                                    {c.label}
                                </button>
                            ))}
                        </div>

                        {filtered.length === 0 ? (
                            <div className="text-center py-24">
                                <div className="text-6xl mb-4">🔍</div>
                                <p className="text-white font-display text-2xl mb-2">Produk Tidak Ditemukan</p>
                                <p className="text-silver font-body text-sm mb-6">Coba ubah filter atau kata kunci pencarian</p>
                                <button onClick={resetFilters} className="btn-secondary">Reset Filter</button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                                {filtered.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
