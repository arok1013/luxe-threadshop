import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { useCart } from '@/Layouts/AppLayout';

export default function CartIndex() {
    const { cart, removeFromCart, updateQty, clearCart } = useCart();

    const fmt = (p) => `Rp ${p.toLocaleString('id-ID')}`;
    const SHIPPING_COST = 15000;
    const subtotal = cart.reduce((sum, i) => sum + i.price * (i.qty || 1), 0);
    const total = subtotal + (cart.length > 0 ? SHIPPING_COST : 0);

    if (cart.length === 0) {
        return (
            <AppLayout>
                <Head title="Keranjang Belanja — Luxe Thread" />
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-20">
                    <div className="text-8xl mb-6 opacity-30">🛍️</div>
                    <h2 className="font-display text-4xl text-white mb-3">Keranjang Kosong</h2>
                    <p className="text-silver font-body text-base mb-8 max-w-sm">
                        Belum ada produk di keranjang Anda. Yuk, temukan koleksi fashion terbaik kami!
                    </p>
                    <Link href="/shop" className="btn-primary btn-lg">
                        Mulai Belanja
                    </Link>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title="Keranjang Belanja — Luxe Thread" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
                {/* Header */}
                <div className="mb-8">
                    <p className="section-subtitle mb-2 tracking-[0.3em]">Belanja</p>
                    <h1 className="section-title">Keranjang Anda</h1>
                    <p className="text-silver text-sm font-body mt-1">{cart.reduce((s, i) => s + (i.qty || 1), 0)} item</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* CART ITEMS */}
                    <div className="flex-1 space-y-4">
                        {/* Clear button */}
                        <div className="flex justify-end">
                            <button
                                onClick={clearCart}
                                className="text-dim hover:text-red-400 text-xs font-body tracking-widest uppercase transition-colors duration-200"
                            >
                                Hapus Semua
                            </button>
                        </div>

                        {cart.map((item, idx) => (
                            <div key={`${item.id}-${item.size}-${item.color}-${idx}`} className="card p-4 flex gap-4 group hover:border-gold-muted transition-colors duration-300">
                                {/* Image */}
                                <Link href={`/product/${item.slug || ''}`} className="shrink-0">
                                    <div className="w-24 h-32 rounded-xl overflow-hidden bg-graphite border border-iron">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                    </div>
                                </Link>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-gold text-[10px] font-body tracking-[0.2em] uppercase">{item.category || 'Fashion'}</p>
                                            <h3 className="font-display text-lg text-white leading-tight mt-0.5">{item.name}</h3>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id, item.size, item.color)}
                                            className="text-dim hover:text-red-400 transition-colors duration-200 text-xl leading-none shrink-0 p-1"
                                            aria-label="Hapus item"
                                        >
                                            ×
                                        </button>
                                    </div>

                                    {/* Variants */}
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-xs text-silver font-body bg-graphite border border-iron px-2 py-0.5 rounded-full">
                                            Ukuran: {item.size}
                                        </span>
                                        <span className="flex items-center gap-1.5 text-xs text-silver font-body bg-graphite border border-iron px-2 py-0.5 rounded-full">
                                            <span className="w-3 h-3 rounded-full border border-iron" style={{ backgroundColor: item.color }} />
                                            {item.colorName || item.color}
                                        </span>
                                    </div>

                                    {/* Price & Qty */}
                                    <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
                                        <span className="text-white font-body font-semibold text-lg">{fmt(item.price)}</span>

                                        {/* Qty control */}
                                        <div className="flex items-center bg-graphite border border-iron rounded-xl overflow-hidden">
                                            <button
                                                onClick={() => updateQty(item.id, item.size, item.color, (item.qty || 1) - 1)}
                                                className="px-3 py-2 text-silver hover:text-white hover:bg-iron transition-all duration-200 text-base leading-none"
                                            >
                                                −
                                            </button>
                                            <span className="w-10 text-center text-white font-body text-sm font-medium">{item.qty || 1}</span>
                                            <button
                                                onClick={() => updateQty(item.id, item.size, item.color, (item.qty || 1) + 1)}
                                                className="px-3 py-2 text-silver hover:text-white hover:bg-iron transition-all duration-200 text-base leading-none"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Item subtotal */}
                                    <p className="text-dim text-xs font-body mt-2">
                                        Subtotal: {fmt(item.price * (item.qty || 1))}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Continue Shopping */}
                        <Link href="/shop" className="inline-flex items-center gap-2 text-gold hover:text-gold-light text-sm font-body transition-colors duration-200 mt-2">
                            ← Lanjut Belanja
                        </Link>
                    </div>

                    {/* ORDER SUMMARY */}
                    <div className="lg:w-96">
                        <div className="card p-6 sticky top-24">
                            <h2 className="text-white font-body font-semibold text-sm tracking-widest uppercase mb-5">Ringkasan Pesanan</h2>

                            {/* Items breakdown */}
                            <div className="space-y-3 mb-5">
                                {cart.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-start gap-2 text-sm font-body">
                                        <span className="text-silver flex-1 min-w-0 truncate">
                                            {item.name} <span className="text-dim">×{item.qty || 1}</span>
                                        </span>
                                        <span className="text-white shrink-0">{fmt(item.price * (item.qty || 1))}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 py-4 border-t border-iron">
                                <div className="flex justify-between text-sm font-body">
                                    <span className="text-silver">Subtotal</span>
                                    <span className="text-white">{fmt(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm font-body">
                                    <span className="text-silver">Ongkos Kirim</span>
                                    <span className="text-white">{fmt(SHIPPING_COST)}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center py-4 border-t border-iron">
                                <span className="text-cream font-body font-semibold text-sm tracking-wider uppercase">Total</span>
                                <span className="text-white font-body font-bold text-xl">{fmt(total)}</span>
                            </div>

                            {/* Promo code (decorative) */}
                            <div className="mb-5">
                                <div className="flex gap-2">
                                    <input type="text" placeholder="Kode promo" className="form-input flex-1 text-sm" />
                                    <button className="btn-secondary btn-sm shrink-0">Pakai</button>
                                </div>
                            </div>

                            <Link href="/checkout" className="btn-primary btn-full text-center justify-center">
                                Lanjut ke Checkout →
                            </Link>

                            <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-center gap-2 text-xs text-dim font-body">
                                    <span>🔒</span>
                                    <span>Checkout aman & terlindungi</span>
                                </div>
                                <div className="flex items-center justify-center gap-2 text-xs text-dim font-body">
                                    <span className="font-bold text-gold text-[10px] font-body tracking-wider border border-gold/30 px-1.5 py-0.5 rounded">QRIS</span>
                                    <span>Bayar dari bank apapun</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
