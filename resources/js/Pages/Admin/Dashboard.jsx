import { Head, Link } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { mockDb } from '@/mockDb';

export default function Dashboard() {
    const products = useMemo(() => mockDb.getProducts(), []);
    const orders = useMemo(() => mockDb.getOrders(), []);

    // 1. STATS CALCULATIONS
    const stats = useMemo(() => {
        const today = new Date().toISOString().slice(0, 10);
        
        const ordersToday = orders.filter(o => o.created_at.startsWith(today));
        const revenueToday = ordersToday
            .filter(o => o.status !== 'cancelled')
            .reduce((sum, o) => sum + o.total_amount, 0);
            
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        const lowStockProducts = products.filter(p => p.stock <= 5).length;

        return {
            totalOrdersToday: ordersToday.length,
            revenueToday,
            pendingOrders,
            lowStockProducts
        };
    }, [products, orders]);

    // 2. MOCK 7-DAY CHART DATA & SVG GENERATOR
    const chartData = useMemo(() => {
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().slice(0, 10);
            const dateLabel = date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
            
            const dayOrders = orders.filter(o => o.created_at.startsWith(dateString));
            const dayRevenue = dayOrders.reduce((sum, o) => sum + o.total_amount, 0);
            const dayCount = dayOrders.length;
            
            data.push({ label: dateLabel, revenue: dayRevenue, count: dayCount });
        }
        return data;
    }, [orders]);

    const maxRevenue = useMemo(() => {
        const maxVal = Math.max(...chartData.map(d => d.revenue));
        return maxVal > 0 ? maxVal : 1000000; // prevent division by zero
    }, [chartData]);

    const fmt = (p) => `Rp ${p.toLocaleString('id-ID')}`;
    const recentOrders = orders.slice(0, 5);
    const lowStockItems = products.filter(p => p.stock <= 5).slice(0, 5);

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'paid': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'processing': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
            case 'shipped': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
            case 'delivered': return 'bg-green-500/10 text-green-400 border-green-500/20';
            default: return 'bg-red-500/10 text-red-400 border-red-500/20';
        }
    };

    return (
        <AdminLayout title="Dasbor">
            <Head title="Admin Dashboard — Luxe Thread" />

            {/* OVERVIEW STATS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {/* Orders Card */}
                <div className="bg-charcoal border border-iron rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gold" />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-body tracking-wider text-silver uppercase">Order Hari Ini</p>
                            <h3 className="font-display text-4xl text-white font-semibold mt-2">{stats.totalOrdersToday}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold">
                            📦
                        </div>
                    </div>
                    <p className="text-[10px] text-dim font-body mt-3">Pesanan masuk hari ini</p>
                </div>

                {/* Revenue Card */}
                <div className="bg-charcoal border border-iron rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gold" />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-body tracking-wider text-silver uppercase">Pendapatan Hari Ini</p>
                            <h3 className="font-display text-3xl text-white font-semibold mt-3">{fmt(stats.revenueToday)}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold">
                            💰
                        </div>
                    </div>
                    <p className="text-[10px] text-dim font-body mt-3">Total omzet hari ini</p>
                </div>

                {/* Pending Card */}
                <div className="bg-charcoal border border-iron rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gold" />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-body tracking-wider text-silver uppercase">Order Pending</p>
                            <h3 className="font-display text-4xl text-white font-semibold mt-2">{stats.pendingOrders}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold">
                            ⏳
                        </div>
                    </div>
                    <p className="text-[10px] text-dim font-body mt-3">Perlu konfirmasi pembayaran</p>
                </div>

                {/* Low Stock Card */}
                <div className="bg-charcoal border border-iron rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-red-500" />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-body tracking-wider text-silver uppercase">Stok Menipis</p>
                            <h3 className="font-display text-4xl text-red-500 font-semibold mt-2">{stats.lowStockProducts}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                            ⚠️
                        </div>
                    </div>
                    <p className="text-[10px] text-dim font-body mt-3">Produk dengan stok &le; 5</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* CHART PANEL */}
                <div className="bg-charcoal border border-iron rounded-2xl p-6 lg:col-span-2">
                    <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase mb-6">Tren Penjualan (7 Hari Terakhir)</h3>
                    
                    {/* SVG Bar Chart */}
                    <div className="h-64 flex items-end justify-between gap-4 pt-4 px-2 relative">
                        {/* Grid lines */}
                        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6 text-[10px] font-mono text-dim">
                            <div className="border-b border-iron/50 w-full pb-1 text-right">{fmt(maxRevenue)}</div>
                            <div className="border-b border-iron/30 w-full pb-1 text-right">{fmt(maxRevenue / 2)}</div>
                            <div className="border-b border-iron/10 w-full pb-1 text-right">Rp 0</div>
                        </div>

                        {chartData.map((day, idx) => {
                            const barHeight = maxRevenue > 0 ? (day.revenue / maxRevenue) * 80 : 0; // max 80% height
                            return (
                                <div key={idx} className="flex-1 flex flex-col items-center z-10 group cursor-pointer">
                                    {/* Tooltip */}
                                    <div className="absolute bottom-20 bg-graphite border border-iron text-[10px] py-1.5 px-2.5 rounded-lg text-white font-body opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-elevated">
                                        <p className="font-semibold text-gold">{day.label}</p>
                                        <p className="mt-0.5">{fmt(day.revenue)}</p>
                                        <p className="text-silver">{day.count} Order</p>
                                    </div>
                                    {/* Bar */}
                                    <div
                                        className="w-full sm:w-10 bg-gradient-gold rounded-t-lg transition-all duration-500 hover:opacity-80"
                                        style={{ height: `${Math.max(4, barHeight)}%`, minHeight: day.revenue > 0 ? '4px' : '2px' }}
                                    />
                                    {/* Label */}
                                    <span className="text-[10px] font-body text-silver mt-3 select-none text-center truncate w-full">
                                        {day.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* LOW STOCK PANEL */}
                <div className="bg-charcoal border border-iron rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase">Stok Menipis</h3>
                        <Link href="/admin/products?filter=low_stock" className="text-gold text-xs font-body hover:underline">Semua →</Link>
                    </div>
                    {lowStockItems.length === 0 ? (
                        <div className="h-48 flex flex-col items-center justify-center text-center">
                            <span className="text-3xl mb-2">🌿</span>
                            <p className="text-silver text-xs font-body">Semua stok produk aman.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {lowStockItems.map(item => (
                                <div key={item.id} className="flex items-center justify-between border-b border-iron/40 pb-3 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img src={item.image} alt={item.name} className="w-10 h-12 rounded object-cover border border-iron bg-graphite" />
                                        <div className="min-w-0">
                                            <p className="text-white text-xs font-body font-medium truncate">{item.name}</p>
                                            <p className="text-[10px] text-silver font-body uppercase mt-0.5">{item.category}</p>
                                        </div>
                                    </div>
                                    <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${item.stock === 0 ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                                        Stok: {item.stock}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* RECENT ORDERS TABLE */}
            <div className="bg-charcoal border border-iron rounded-2xl p-6 mt-6">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase">Pesanan Terbaru</h3>
                    <Link href="/admin/orders" className="text-gold text-xs font-body hover:underline">Lihat Semua →</Link>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="py-12 text-center">
                        <span className="text-4xl mb-3 block">🛍️</span>
                        <p className="text-silver text-sm font-body">Belum ada pesanan yang masuk.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-iron text-[10px] font-body tracking-wider text-silver uppercase">
                                    <th className="pb-3 font-semibold">No. Order</th>
                                    <th className="pb-3 font-semibold">Pemesan</th>
                                    <th className="pb-3 font-semibold">Tanggal</th>
                                    <th className="pb-3 font-semibold">Total</th>
                                    <th className="pb-3 font-semibold">Status</th>
                                    <th className="pb-3 font-semibold text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="text-xs font-body text-silver">
                                {recentOrders.map(order => (
                                    <tr key={order.id} className="border-b border-iron/40 hover:bg-white/1">
                                        <td className="py-3.5 font-mono text-gold font-medium tracking-wide">{order.order_number}</td>
                                        <td className="py-3.5 text-white font-medium">{order.customer_name}</td>
                                        <td className="py-3.5">{new Date(order.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                                        <td className="py-3.5 text-white font-medium">{fmt(order.total_amount)}</td>
                                        <td className="py-3.5">
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                                                ● {order.status}
                                            </span>
                                        </td>
                                        <td className="py-3.5 text-right">
                                            <Link
                                                href={`/admin/orders?order=${order.order_number}`}
                                                className="text-gold hover:text-gold-light transition-colors text-xs font-medium"
                                            >
                                                Detail
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
