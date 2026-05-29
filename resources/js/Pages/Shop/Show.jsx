import { Head, Link } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { useCart } from '@/Layouts/AppLayout';

const SIZE_GUIDE = {
    XS: { dada: '80–83', pinggang: '60–63', pinggul: '86–89' },
    S:  { dada: '84–87', pinggang: '64–67', pinggul: '90–93' },
    M:  { dada: '88–92', pinggang: '68–72', pinggul: '94–98' },
    L:  { dada: '93–97', pinggang: '73–77', pinggul: '99–103' },
    XL: { dada: '98–103', pinggang: '78–83', pinggul: '104–109' },
};

const SHOE_SIZE_GUIDE = [
    { footCm: '23', footIn: '9.06', us: '5.5', uk: '4', eu: '35.5', jp: '23', cn: '36' },
    { footCm: '23.5', footIn: '9.25', us: '6', uk: '4.5', eu: '36', jp: '23.5', cn: '37' },
    { footCm: '24.5', footIn: '9.65', us: '7', uk: '5.5', eu: '37', jp: '24.5', cn: '39' },
    { footCm: '25', footIn: '9.84', us: '7.5', uk: '6', eu: '37.5', jp: '25', cn: '40' },
    { footCm: '25.5', footIn: '10.04', us: '8', uk: '6.5', eu: '38', jp: '25.5', cn: '41' },
    { footCm: '26', footIn: '10.24', us: '8.5', uk: '7', eu: '38.5', jp: '26', cn: '42' },
    { footCm: '26.5', footIn: '10.43', us: '9', uk: '7.5', eu: '39', jp: '26.5', cn: '43' },
    { footCm: '27.5', footIn: '10.83', us: '10', uk: '8.5', eu: '40', jp: '27.5', cn: '45' },
    { footCm: '28', footIn: '11.02', us: '10.5', uk: '9', eu: '40.5', jp: '28', cn: '46' },
    { footCm: '28.5', footIn: '11.22', us: '11', uk: '9.5', eu: '41', jp: '28.5', cn: '47' },
    { footCm: '29.5', footIn: '11.61', us: '12', uk: '10.5', eu: '42', jp: '29.5', cn: '49' },
    { footCm: '30', footIn: '11.81', us: '12.5', uk: '11', eu: '42.5', jp: '30', cn: '50' },
];

export default function ProductShow({ dbProduct, settings = {} }) {
    const { addToCart } = useCart();

    const product = useMemo(() => {
        if (!dbProduct) return null;

        return {
            ...dbProduct,
            originalPrice: dbProduct.originalPrice ?? dbProduct.original_price,
            images: dbProduct.images?.length ? dbProduct.images : [dbProduct.image].filter(Boolean),
            colors: dbProduct.colors?.length ? dbProduct.colors : [{ hex: '#000000', name: 'Default' }],
            sizes: dbProduct.sizes?.length ? dbProduct.sizes : ['One Size'],
        };
    }, [dbProduct]);

    const whatsappNumber = settings.store_whatsapp || '081226696721';

    const [activeImage, setActiveImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [qty, setQty] = useState(1);
    const [activeTab, setActiveTab] = useState('desc');
    const [showSizeGuide, setShowSizeGuide] = useState(false);
    const [imgZoom, setImgZoom] = useState(false);

    const color = selectedColor || product?.colors?.[0] || { hex: '#000000', name: 'Default' };
    const isShoe = product?.category === 'sepatu';

    // Handle product not found
    if (!product) {
        return (
            <AppLayout>
                <Head title="Produk Tidak Ditemukan — Luxe Thread" />
                <div className="max-w-7xl mx-auto px-4 py-24 text-center">
                    <div className="text-6xl mb-6">🔍</div>
                    <h1 className="font-display text-3xl text-white mb-4">Produk Tidak Ditemukan</h1>
                    <p className="text-silver font-body mb-8">Maaf, produk yang Anda cari tidak tersedia atau telah dinonaktifkan.</p>
                    <Link href="/shop" className="btn-primary">Kembali ke Katalog</Link>
                </div>
            </AppLayout>
        );
    }

    const fmt = (p) => `Rp ${p.toLocaleString('id-ID')}`;
    const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

    const handleAddToCart = () => {
        if (!selectedSize) {
            alert('Silakan pilih ukuran terlebih dahulu');
            return;
        }
        addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: selectedSize,
            color: color.hex || color,
            colorName: color.name || 'Default',
            qty,
            slug: product.slug,
        });
    };

    const handleBuyNow = () => {
        if (!selectedSize) { alert('Silakan pilih ukuran'); return; }
        handleAddToCart();
        window.location.href = '/cart';
    };

    return (
        <AppLayout>
            <Head title={`${product.name} — Luxe Thread`} />

            {/* BREADCRUMB */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                <div className="flex items-center gap-2 text-xs font-body text-dim">
                    <Link href="/" className="hover:text-gold transition-colors">Home</Link>
                    <span>/</span>
                    <Link href="/shop" className="hover:text-gold transition-colors">Shop</Link>
                    <span>/</span>
                    <Link href={`/shop?category=${product.category.toLowerCase()}`} className="hover:text-gold transition-colors">{product.category}</Link>
                    <span>/</span>
                    <span className="text-silver">{product.name}</span>
                </div>
            </div>

            {/* PRODUCT DETAIL */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

                    {/* === IMAGE GALLERY === */}
                    <div className="flex flex-col-reverse sm:flex-row gap-4">
                        {/* Thumbnails */}
                        <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible">
                            {product.images.map((img, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveImage(i)}
                                    className={`shrink-0 w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all duration-200 ${i === activeImage ? 'border-gold' : 'border-iron hover:border-gold-muted'}`}
                                >
                                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>

                        {/* Main Image */}
                        <div
                            className="flex-1 relative overflow-hidden rounded-2xl cursor-zoom-in"
                            style={{ aspectRatio: '3/4' }}
                            onClick={() => setImgZoom(true)}
                        >
                            {product.badge && (
                                <span className={`absolute top-4 left-4 z-10 badge ${product.badge === 'Sale' ? 'badge--sale' : 'badge--new'} static top-auto left-auto inline-block`}>{product.badge}</span>
                            )}
                            {discount > 0 && (
                                <span className="absolute top-4 right-4 z-10 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full font-body">-{discount}%</span>
                            )}
                            <img
                                src={product.images[activeImage]}
                                alt={product.name}
                                className="w-full h-full object-cover transition-all duration-500 hover:scale-105"
                            />
                            <div className="absolute bottom-4 right-4 bg-black/50 text-white text-[10px] px-2 py-1 rounded font-body tracking-wider backdrop-blur-sm">
                                {activeImage + 1} / {product.images.length}
                            </div>
                        </div>
                    </div>

                    {/* === PRODUCT INFO === */}
                    <div className="flex flex-col">
                        {/* Category & Name */}
                        <div>
                            <p className="text-gold text-xs font-body font-medium tracking-[0.25em] uppercase">{product.category}</p>
                            <h1 className="font-display text-4xl md:text-5xl font-light text-white mt-2 leading-tight">{product.name}</h1>
                            <p className="text-dim text-xs font-body mt-1">SKU: {product.sku}</p>
                        </div>

                        {/* Price */}
                        <div className="flex items-center gap-3 mt-5 flex-wrap">
                            <span className="font-body text-3xl font-semibold text-white">{fmt(product.price)}</span>
                            {product.originalPrice && (
                                <>
                                    <span className="font-body text-lg text-silver line-through">{fmt(product.originalPrice)}</span>
                                    <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full font-body">Hemat {fmt(product.originalPrice - product.price)}</span>
                                </>
                            )}
                        </div>

                        {/* Stock */}
                        <div className="flex items-center gap-2 mt-2">
                            <div className={`w-2 h-2 rounded-full ${product.stock > 5 ? 'bg-green-500' : product.stock > 0 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                            <span className="text-xs font-body text-silver">
                                {product.stock === 0 ? 'Stok Habis' : product.stock <= 5 ? `Sisa ${product.stock} item — Segera pesan!` : `${product.stock} tersedia`}
                            </span>
                        </div>

                        {/* Divider */}
                        <div className="my-5 h-px bg-iron" />

                        {/* Color Select */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-cream text-sm font-body font-medium">Warna: <span className="text-gold">{color.name}</span></p>
                            </div>
                            <div className="flex gap-3">
                                {product.colors.map((c) => (
                                    <button
                                        key={c.hex}
                                        onClick={() => setSelectedColor(c)}
                                        title={c.name}
                                        className={`w-9 h-9 rounded-full transition-all duration-200 border-2 ${color.hex === c.hex ? 'border-gold scale-110 shadow-gold' : 'border-iron hover:border-gold-muted'}`}
                                        style={{ backgroundColor: c.hex }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Size Select */}
                        <div className="mt-5">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-cream text-sm font-body font-medium">Ukuran: <span className="text-gold">{selectedSize || 'Pilih Ukuran'}</span></p>
                                <button onClick={() => setShowSizeGuide(!showSizeGuide)} className="text-gold text-xs font-body hover:text-gold-light transition-colors underline">
                                    Panduan Ukuran
                                </button>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                {product.sizes.map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setSelectedSize(s)}
                                        className={`w-12 h-12 rounded-xl text-sm font-body font-medium transition-all duration-200 border ${selectedSize === s ? 'bg-gold border-gold text-obsidian shadow-gold' : 'border-iron text-silver hover:border-gold hover:text-gold bg-graphite'}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>

                            {/* Size Guide */}
                            {showSizeGuide && (
                                <div className="mt-4 p-4 bg-graphite rounded-xl border border-iron text-xs font-body">
                                    <p className="text-white font-semibold mb-2 tracking-wider">{isShoe ? 'Panduan Ukuran Sepatu' : 'Panduan Ukuran (cm)'}</p>
                                    <table className="w-full">
                                        {isShoe ? (
                                            <>
                                                <thead>
                                                    <tr className="text-gold text-left">
                                                        <th className="pb-2 font-medium">Panjang Kaki (cm)</th>
                                                        <th className="pb-2 font-medium">Panjang Kaki (inci)</th>
                                                        <th className="pb-2 font-medium">US</th>
                                                        <th className="pb-2 font-medium">UK</th>
                                                        <th className="pb-2 font-medium">EU</th>
                                                        <th className="pb-2 font-medium">JP</th>
                                                        <th className="pb-2 font-medium">CN</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {SHOE_SIZE_GUIDE.map((row) => (
                                                        <tr key={row.eu} className={`border-t border-iron ${selectedSize === `EU: ${row.eu}` ? 'text-gold' : 'text-silver'}`}>
                                                            <td className="py-1.5">{row.footCm}</td>
                                                            <td className="py-1.5">{row.footIn}</td>
                                                            <td className="py-1.5">{row.us}</td>
                                                            <td className="py-1.5">{row.uk}</td>
                                                            <td className="py-1.5 font-semibold">EU: {row.eu}</td>
                                                            <td className="py-1.5">{row.jp}</td>
                                                            <td className="py-1.5">{row.cn}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </>
                                        ) : (
                                            <>
                                                <thead>
                                                    <tr className="text-gold text-left">
                                                        <th className="pb-2 font-medium">Ukuran</th>
                                                        <th className="pb-2 font-medium">Dada</th>
                                                        <th className="pb-2 font-medium">Pinggang</th>
                                                        <th className="pb-2 font-medium">Pinggul</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Object.entries(SIZE_GUIDE).map(([s, v]) => (
                                                        <tr key={s} className={`border-t border-iron ${selectedSize === s ? 'text-gold' : 'text-silver'}`}>
                                                            <td className="py-1.5 font-semibold">{s}</td>
                                                            <td className="py-1.5">{v.dada}</td>
                                                            <td className="py-1.5">{v.pinggang}</td>
                                                            <td className="py-1.5">{v.pinggul}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </>
                                        )}
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Qty */}
                        <div className="mt-5">
                            <p className="text-cream text-sm font-body font-medium mb-3">Jumlah</p>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center bg-graphite border border-iron rounded-xl overflow-hidden">
                                    <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 text-silver hover:text-white hover:bg-iron transition-all duration-200 text-lg leading-none">−</button>
                                    <span className="w-12 text-center text-white font-body font-medium text-sm">{qty}</span>
                                    <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-4 py-3 text-silver hover:text-white hover:bg-iron transition-all duration-200 text-lg leading-none">+</button>
                                </div>
                                <span className="text-dim text-xs font-body">Max {product.stock}</span>
                            </div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 mt-7">
                            <button onClick={handleBuyNow} className="btn-primary btn-lg btn-full">
                                Beli Sekarang
                            </button>
                            <button onClick={handleAddToCart} className="btn-secondary btn-lg btn-full sm:btn-auto">
                                + Keranjang
                            </button>
                        </div>

                        {/* WhatsApp Ask */}
                        <div className="mt-4">
                            <a
                                href={`https://wa.me/${whatsappNumber}?text=Halo%20Luxe%20Thread!%20Saya%20tertarik%20dengan%20produk%20${encodeURIComponent(product.name)}%20(${product.sku}).%20Apakah%20tersedia?`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 text-silver hover:text-green-400 transition-colors duration-200 text-sm font-body py-2"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.885 3.49"/></svg>
                                Tanya lewat WhatsApp
                            </a>
                        </div>

                        {/* Shipping & Trust */}
                        <div className="mt-5 p-4 bg-graphite rounded-xl border border-iron space-y-3">
                            {[
                                { icon: '🚚', text: 'Estimasi pengiriman 2–5 hari kerja' },
                                { icon: '💳', text: 'Pembayaran aman via QRIS' },
                                { icon: '💬', text: 'Konfirmasi order via WhatsApp' },
                                { icon: '📦', text: `Berat: ${product.weight}g — dikemas dengan aman` },
                            ].map((item) => (
                                <div key={item.text} className="flex items-center gap-3 text-sm font-body text-silver">
                                    <span>{item.icon}</span>
                                    <span>{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* PRODUCT TABS */}
                <div className="mt-16">
                    <div className="flex gap-0 border-b border-iron">
                        {[
                            { key: 'desc', label: 'Deskripsi' },
                            { key: 'care', label: 'Perawatan' },
                            { key: 'shipping', label: 'Pengiriman' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-6 py-4 text-xs font-body font-medium tracking-widest uppercase transition-all duration-200 border-b-2 -mb-px ${activeTab === tab.key ? 'border-gold text-gold' : 'border-transparent text-dim hover:text-silver'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <div className="py-8 max-w-2xl">
                        {activeTab === 'desc' && (
                            <div className="text-silver font-body text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: product.description }} />
                        )}
                        {activeTab === 'care' && (
                            <div className="text-silver font-body text-sm leading-loose space-y-2">
                                <p>• Cuci tangan dengan air dingin menggunakan sabun lembut</p>
                                <p>• Jangan diperas, gulung di handuk untuk menghilangkan air</p>
                                <p>• Keringkan di tempat teduh, jangan di bawah sinar matahari langsung</p>
                                <p>• Setrika suhu rendah jika diperlukan (dry iron)</p>
                                <p>• Dry clean direkomendasikan untuk hasil terbaik</p>
                            </div>
                        )}
                        {activeTab === 'shipping' && (
                            <div className="text-silver font-body text-sm leading-loose space-y-2">
                                <p>• Pengiriman ke seluruh Indonesia via JNE, J&T, atau SiCepat</p>
                                <p>• Estimasi 2–5 hari kerja setelah pembayaran dikonfirmasi</p>
                                <p>• Ongkos kirim menyesuaikan wilayah tujuan</p>
                                <p>• Produk dikemas dengan aman menggunakan bubble wrap</p>
                                <p>• Nomor resi dikirimkan via WhatsApp setelah barang dikirim</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* RELATED PRODUCTS */}
                <div className="mt-8">
                    <div className="flex items-end justify-between mb-8">
                        <div>
                            <p className="section-subtitle mb-1 tracking-[0.3em]">Mungkin Anda Suka</p>
                            <h2 className="font-display text-3xl text-white">Produk Terkait</h2>
                        </div>
                        <Link href="/shop" className="btn-ghost text-xs tracking-widest">Lihat Semua →</Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <p className="text-silver text-sm font-body">Produk terkait akan tampil saat katalog memiliki produk lain di kategori yang sama.</p>
                    </div>
                </div>
            </div>

            {/* ZOOM MODAL */}
            {imgZoom && (
                <div
                    className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center cursor-zoom-out"
                    onClick={() => setImgZoom(false)}
                >
                    <img src={product.images[activeImage]} alt={product.name} className="max-h-screen max-w-screen-lg object-contain p-4" />
                    <button onClick={() => setImgZoom(false)} className="absolute top-4 right-4 text-white text-4xl hover:text-gold transition-colors">×</button>
                </div>
            )}
        </AppLayout>
    );
}
