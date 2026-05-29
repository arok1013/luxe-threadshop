import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { mockDb } from '@/mockDb';

// Cart Context
const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

// === CART PROVIDER (wraps entire app in app.jsx) ===
export function CartProvider({ children }) {
    const [cart, setCart] = useState(() => {
        try { return JSON.parse(localStorage.getItem('luxe_cart') || '[]'); } catch { return []; }
    });
    const [toast, setToast] = useState(null);

    useEffect(() => {
        localStorage.setItem('luxe_cart', JSON.stringify(cart));
    }, [cart]);

    const cartCount = cart.reduce((sum, item) => sum + (item.qty || 1), 0);

    const addToCart = (product) => {
        setCart(prev => {
            const exists = prev.find(i => i.id === product.id && i.size === product.size && i.color === product.color);
            if (exists) {
                return prev.map(i => (i.id === product.id && i.size === product.size && i.color === product.color)
                    ? { ...i, qty: (i.qty || 1) + (product.qty || 1) }
                    : i
                );
            }
            return [...prev, { ...product, qty: product.qty || 1 }];
        });
        showToast(`${product.name} ditambahkan ke keranjang`, 'success');
    };

    const removeFromCart = (id, size, color) => {
        setCart(prev => prev.filter(i => !(i.id === id && i.size === size && i.color === color)));
    };

    const updateQty = (id, size, color, qty) => {
        if (qty < 1) { removeFromCart(id, size, color); return; }
        setCart(prev => prev.map(i => (i.id === id && i.size === size && i.color === color) ? { ...i, qty } : i));
    };

    const clearCart = () => setCart([]);

    const showToast = (message, type = 'info') => {
        setToast({ message, type, id: Date.now() });
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, showToast, cartCount }}>
            {children}
            {toast && (
                <Toast
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </CartContext.Provider>
    );
}

// === TOAST NOTIFICATION ===
function Toast({ message, type, onClose }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3500);
        return () => clearTimeout(timer);
    }, [onClose]);

    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : '•';
    const borderColor = type === 'success' ? '#2ECC71' : type === 'error' ? '#E74C3C' : '#C9A84C';

    return (
        <div
            className="fixed bottom-6 right-6 z-[9999] bg-charcoal border border-iron rounded-xl flex items-center gap-3 shadow-elevated animate-slide-up"
            style={{ borderLeft: `3px solid ${borderColor}`, padding: '16px 20px', maxWidth: '360px' }}
        >
            <span className="text-lg" style={{ color: borderColor }}>{icon}</span>
            <div>
                <p className="text-white text-sm font-body">{message}</p>
            </div>
            <button onClick={onClose} className="ml-auto text-silver hover:text-white text-lg leading-none">×</button>
        </div>
    );
}

export default function AppLayout({ children, title = 'Luxe Thread' }) {
    const { props: pageProps, url } = usePage();
    const { dbProducts, dbCategories, dbOrders, settings: serverSettings } = pageProps;
    const { cartCount } = useCart();

    useEffect(() => {
        if (dbProducts) {
            localStorage.setItem('luxe_products', JSON.stringify(dbProducts));
        }
        if (dbCategories) {
            localStorage.setItem('luxe_categories', JSON.stringify(dbCategories));
        }
        if (dbOrders) {
            localStorage.setItem('luxe_orders', JSON.stringify(dbOrders));
        }
        if (serverSettings) {
            localStorage.setItem('luxe_settings', JSON.stringify(serverSettings));
        }
    }, [dbProducts, dbCategories, dbOrders, serverSettings]);

    const settings = useMemo(() => serverSettings || mockDb.getSettings() || {}, [serverSettings]);
    const storeName = settings.store_name || 'Luxe Thread';
    const storeTagline = settings.store_tagline || 'Wear Your Story';
    const whatsappNumber = settings.store_whatsapp || '081226696721';
    const instagramUser = settings.store_instagram || '@luxethread.id';

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [url]);

    const navLinks = [
        { href: '/', label: 'Home' },
        { href: '/shop', label: 'Shop' },
        { href: '/shop?category=baju', label: 'Baju' },
        { href: '/shop?category=celana', label: 'Celana' },
        { href: '/shop?filter=new', label: 'New Arrival' },
        { href: '/shop?filter=sale', label: 'Sale' },
    ];

    const isActive = (href) => url === href || (href !== '/' && url.startsWith(href));

    return (
        <div className="min-h-screen bg-obsidian">
            {/* NAVBAR */}
                <nav
                    className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-glass shadow-elevated' : 'bg-glass'}`}
                    style={{ borderBottom: '1px solid rgba(201,168,76,0.15)', height: '72px' }}
                >
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-6">
                        {/* Logo */}
                        <Link href="/" className="flex flex-col leading-none group">
                            <span className="font-display text-2xl font-semibold tracking-[0.15em] text-gradient-gold transition-all duration-300 group-hover:opacity-80">
                                {storeName.toUpperCase()}
                            </span>
                            <span className="text-silver text-[9px] tracking-[0.3em] uppercase font-body mt-0.5">{storeTagline}</span>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden lg:flex items-center gap-8">
                            {navLinks.map(link => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`nav-link ${isActive(link.href) ? 'text-gold' : ''}`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-4">
                            {/* Search */}
                            <Link href="/shop" className="hidden sm:flex text-silver hover:text-gold transition-colors duration-200 p-2">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                                </svg>
                            </Link>
                            {/* Cart */}
                            <Link href="/cart" className="relative flex items-center gap-2 text-silver hover:text-gold transition-colors duration-200 p-2">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
                                </svg>
                                {cartCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gold text-obsidian text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse-gold">
                                        {cartCount > 9 ? '9+' : cartCount}
                                    </span>
                                )}
                            </Link>
                            {/* Admin */}
                            <Link href="/admin/login" className="hidden sm:flex text-dim hover:text-silver transition-colors duration-200 text-xs tracking-widest uppercase font-body">
                                Admin
                            </Link>
                            {/* Hamburger */}
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="lg:hidden text-silver hover:text-white p-2 transition-colors duration-200"
                                aria-label="Toggle menu"
                            >
                                {mobileMenuOpen ? (
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                                ) : (
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                                )}
                            </button>
                        </div>
                    </div>
                </nav>

                {/* MOBILE DRAWER */}
                <div
                    className={`fixed inset-0 z-40 transition-all duration-300 ${mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                >
                    <div
                        className={`absolute inset-0 bg-black transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-60' : 'opacity-0'}`}
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <div
                        className={`absolute left-0 top-0 bottom-0 w-72 bg-obsidian transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
                        style={{ borderRight: '1px solid rgba(201,168,76,0.1)' }}
                    >
                        <div className="p-6 pt-20">
                            <div className="flex flex-col">
                                <span className="font-display text-2xl tracking-[0.15em] text-gradient-gold">{storeName.toUpperCase()}</span>
                                <span className="text-dim text-[9px] tracking-[0.3em] uppercase font-body mt-1">{storeTagline}</span>
                            </div>
                            <div className="mt-8 flex flex-col gap-1">
                                {navLinks.map(link => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`py-3 text-base font-body tracking-widest uppercase transition-colors duration-200 border-b border-iron ${isActive(link.href) ? 'text-gold' : 'text-silver hover:text-white'}`}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                                <Link
                                    href="/admin/login"
                                    className="py-3 text-sm font-body tracking-widest uppercase text-dim hover:text-silver transition-colors duration-200"
                                >
                                    Admin Panel
                                </Link>
                            </div>
                            <div className="mt-8 p-4 bg-graphite rounded-xl border border-iron">
                                <p className="text-xs text-silver tracking-wider">Hubungi Kami</p>
                                <a href={`https://wa.me/${whatsappNumber}`} className="text-gold text-sm font-medium mt-1 block hover:text-gold-light transition-colors">
                                    +62 {whatsappNumber.slice(1,4)}-{whatsappNumber.slice(4,8)}-{whatsappNumber.slice(8)}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* PAGE CONTENT */}
                <main className="pt-[72px]">
                    {children}
                </main>

                {/* FOOTER */}
                <footer className="bg-charcoal mt-20" style={{ borderTop: '1px solid rgba(201,168,76,0.1)' }}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                            <div className="md:col-span-1">
                                <div className="flex flex-col">
                                    <span className="font-display text-2xl tracking-[0.15em] text-gradient-gold">{storeName.toUpperCase()}</span>
                                    <span className="text-silver text-[9px] tracking-[0.3em] uppercase font-body mt-1">{storeTagline}</span>
                                </div>
                                <p className="text-silver text-sm leading-relaxed mt-4 font-body">
                                    Platform fashion editorial yang menggabungkan keanggunan dan kenyamanan berbelanja modern.
                                </p>
                                <a
                                    href={`https://wa.me/${whatsappNumber}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 mt-4 text-gold text-sm hover:text-gold-light transition-colors duration-200"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.885 3.49"/>
                                    </svg>
                                    {whatsappNumber}
                                </a>
                            </div>
                            <div>
                                <h4 className="text-white text-xs font-body font-semibold tracking-widest uppercase mb-4">Katalog</h4>
                                <ul className="space-y-3">
                                    {['Semua Produk', 'Baju', 'Celana', 'Dress', 'Aksesoris', 'New Arrival', 'Sale'].map(item => (
                                        <li key={item}>
                                            <Link href="/shop" className="text-silver text-sm hover:text-gold transition-colors duration-200 font-body">{item}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-white text-xs font-body font-semibold tracking-widest uppercase mb-4">Informasi</h4>
                                <ul className="space-y-3">
                                    {['Tentang Kami', 'Cara Pemesanan', 'Pembayaran QRIS', 'Pengiriman', 'Pengembalian', 'FAQ'].map(item => (
                                        <li key={item}>
                                            <a href="#" className="text-silver text-sm hover:text-gold transition-colors duration-200 font-body">{item}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-white text-xs font-body font-semibold tracking-widest uppercase mb-4">Ikuti Kami</h4>
                                <p className="text-silver text-sm font-body mb-4">Dapatkan update koleksi terbaru langsung di Instagram kami.</p>
                                <a href="#" className="inline-flex items-center gap-2 text-gold hover:text-gold-light transition-colors duration-200 text-sm font-body">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" fill="#141414"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="#141414" strokeWidth="2" strokeLinecap="round"/></svg>
                                    {instagramUser}
                                </a>
                                <div className="mt-6 p-4 bg-graphite rounded-xl border border-iron">
                                    <p className="text-xs text-silver mb-2 font-body tracking-wider">Pembayaran</p>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-gold text-obsidian text-[10px] font-bold py-1 px-2 rounded font-body tracking-wider">QRIS</span>
                                        <span className="text-xs text-silver font-body">Universal Payment</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderTop: '1px solid rgba(201,168,76,0.1)' }}>
                            <p className="text-dim text-xs font-body">&copy; 2026 Luxe Thread. All rights reserved.</p>
                            <div className="flex gap-6">
                                <a href="#" className="text-dim hover:text-silver transition-colors text-xs font-body">Kebijakan Privasi</a>
                                <a href="#" className="text-dim hover:text-silver transition-colors text-xs font-body">Syarat & Ketentuan</a>
                            </div>
                        </div>
                    </div>
                </footer>

            </div>
    );
}
