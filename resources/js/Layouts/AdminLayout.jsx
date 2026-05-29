import { Link, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function AdminLayout({ children, title = 'Admin Panel' }) {
    const { url, props: pageProps } = usePage();
    const { auth, dbProducts, dbCategories, dbOrders, settings: serverSettings } = pageProps;

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const menuItems = [
        {
            href: '/admin',
            label: 'Dasbor',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>
                </svg>
            )
        },
        {
            href: '/admin/products',
            label: 'Produk',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.38 3.46L16 22l-4-10-10-4z"/><path d="M18 12.2l-3-3"/>
                </svg>
            )
        },
        {
            href: '/admin/categories',
            label: 'Kategori',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
            )
        },
        {
            href: '/admin/orders',
            label: 'Pesanan',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
            )
        },
        {
            href: '/admin/reports',
            label: 'Laporan',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
                </svg>
            )
        },
        {
            href: '/admin/users',
            label: 'Pengguna',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
            )
        },
        {
            href: '/admin/settings',
            label: 'Settings',
            icon: (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
            )
        }
    ];

    const isActive = (href) => href === '/admin' ? (url === '/admin' || url === '/admin/') : url.startsWith(href);

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/admin/logout');
    };

    return (
        <div className="min-h-screen bg-obsidian text-cream font-body flex">
            {/* SIDEBAR - DESKTOP */}
            <aside
                className={`hidden md:flex flex-col bg-obsidian border-r border-iron shrink-0 transition-all duration-300 ${collapsed ? 'w-[70px]' : 'w-[240px]'}`}
            >
                {/* Logo Area */}
                <div className="h-[60px] flex items-center px-5 border-b border-iron justify-between">
                    {!collapsed && (
                        <div className="flex flex-col">
                            <span className="font-display text-base font-semibold tracking-widest text-gradient-gold">LUXE ADMIN</span>
                            <span className="text-[7px] text-silver tracking-widest uppercase">Management Panel</span>
                        </div>
                    )}
                    {collapsed && (
                        <span className="font-display text-gold text-center w-full font-bold text-lg">LT</span>
                    )}
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="text-silver hover:text-white transition-colors"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
                        </svg>
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 py-6 px-3 space-y-1">
                    {menuItems.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-4 py-3 px-3 rounded-lg text-sm font-medium tracking-wide transition-all duration-200 ${
                                    active
                                        ? 'bg-gold/10 text-gold border-l-3 border-gold rounded-l-none'
                                        : 'text-silver hover:text-white hover:bg-white/3'
                                }`}
                                style={active ? { borderLeft: '3px solid #C9A84C', paddingLeft: '9px' } : {}}
                            >
                                <span className={active ? 'text-gold' : 'text-silver'}>{item.icon}</span>
                                {!collapsed && <span>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Admin Profile & Logout */}
                <div className="p-3 border-t border-iron">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 py-3 px-3 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all duration-200"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        {!collapsed && <span>Keluar</span>}
                    </button>
                </div>
            </aside>

            {/* MOBILE SIDEBAR DRAW */}
            <div className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                {/* Backdrop */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                {/* Menu content */}
                <div className={`absolute top-0 bottom-0 left-0 w-[240px] bg-obsidian border-r border-iron flex flex-col transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="h-[60px] flex items-center justify-between px-5 border-b border-iron">
                        <div className="flex flex-col">
                            <span className="font-display text-base font-semibold tracking-widest text-gradient-gold">LUXE ADMIN</span>
                            <span className="text-[7px] text-silver tracking-widest uppercase">Management Panel</span>
                        </div>
                        <button onClick={() => setMobileOpen(false)} className="text-silver hover:text-white">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                    </div>
                    <nav className="flex-1 py-6 px-3 space-y-1">
                        {menuItems.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-4 py-3 px-3 rounded-lg text-sm font-medium tracking-wide transition-all duration-200 ${
                                        active
                                            ? 'bg-gold/10 text-gold border-l-3 border-gold rounded-l-none'
                                            : 'text-silver hover:text-white hover:bg-white/3'
                                    }`}
                                    style={active ? { borderLeft: '3px solid #C9A84C', paddingLeft: '9px' } : {}}
                                >
                                    <span className={active ? 'text-gold' : 'text-silver'}>{item.icon}</span>
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="p-3 border-t border-iron">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-4 py-3 px-3 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all duration-200"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                            </svg>
                            <span>Keluar</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* TOP BAR */}
                <header className="h-[60px] bg-charcoal border-b border-iron flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
                    <div className="flex items-center gap-3">
                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden text-silver hover:text-white p-1"
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
                            </svg>
                        </button>
                        {/* Breadcrumbs */}
                        <div className="text-xs font-body tracking-wider text-silver flex items-center gap-2">
                            <span className="text-dim">Admin</span>
                            <span>/</span>
                            <span className="text-gold font-medium uppercase">{title}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Notification bell mock */}
                        <div className="relative cursor-pointer text-silver hover:text-white p-1.5 rounded-lg hover:bg-white/3 transition-colors">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                            </svg>
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gold rounded-full" />
                        </div>

                        <div className="h-6 w-px bg-iron" />

                        {/* Admin info */}
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-gold flex items-center justify-center text-obsidian text-xs font-bold font-display shadow-gold">
                                AD
                            </div>
                            <span className="hidden sm:inline text-xs font-medium text-white tracking-wide">Administrator</span>
                        </div>
                    </div>
                </header>

                {/* VIEW PORT */}
                <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
