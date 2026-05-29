import React, { useState, useEffect, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { mockDb } from '@/mockDb';

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

// ─── Mini SVG Bar Chart ─────────────────────────────────────────────────
function BarChart({ data, height = 120 }) {
    if (!data.length) return null;
    const maxVal = Math.max(...data.map(d => d.value), 1);
    const barW = 100 / data.length;

    return (
        <div style={{ width: '100%' }}>
            <svg width="100%" height={height} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
                <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.9"/>
                        <stop offset="100%" stopColor="#7A6030" stopOpacity="0.5"/>
                    </linearGradient>
                </defs>
                {data.map((d, i) => {
                    const barH = (d.value / maxVal) * height;
                    const x = i * barW + barW * 0.15;
                    const w = barW * 0.7;
                    const y = height - barH;
                    return (
                        <g key={i}>
                            <rect x={x} y={y} width={w} height={barH}
                                fill="url(#barGrad)" rx="1" opacity="0.85"/>
                        </g>
                    );
                })}
            </svg>
            {/* Month labels rendered in HTML for crisp, sharp text */}
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 6 }}>
                {data.map((d, i) => (
                    <div key={i} style={{
                        fontFamily: 'Jost, sans-serif',
                        fontSize: 11,
                        color: '#6B7280',
                        textAlign: 'center',
                        flex: 1,
                    }}>
                        {d.label}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Mini Donut Chart ────────────────────────────────────────────────────
function DonutChart({ segments, size = 100 }) {
    const r = 35, cx = 50, cy = 50, circ = 2 * Math.PI * r;
    const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
    let offset = 0;
    return (
        <svg width={size} height={size} viewBox="0 0 100 100">
            {segments.map((seg, i) => {
                const pct = seg.value / total;
                const dash = pct * circ;
                const elem = (
                    <circle key={i} cx={cx} cy={cy} r={r}
                        fill="none" stroke={seg.color} strokeWidth="12"
                        strokeDasharray={`${dash} ${circ - dash}`}
                        strokeDashoffset={-offset}
                        transform="rotate(-90 50 50)"
                    />
                );
                offset += dash;
                return elem;
            })}
            <circle cx={cx} cy={cy} r="24" fill="#0D0D0D"/>
            <text x="50" y="55" textAnchor="middle" fill="#C9A84C"
                fontSize="13" fontWeight="bold" fontFamily="Jost, sans-serif">
                {total}
            </text>
        </svg>
    );
}

export default function ReportsIndex() {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [period, setPeriod] = useState('30'); // days
    const [exportMsg, setExportMsg] = useState('');

    useEffect(() => {
        setOrders(mockDb.getOrders());
        setProducts(mockDb.getProducts());
    }, []);

    const periodDays = parseInt(period);

    const stats = useMemo(() => {
        const now = Date.now();
        const cutoff = now - periodDays * 86400000;

        const periodOrders = orders.filter(o => new Date(o.created_at).getTime() >= cutoff);
        const paidOrders = periodOrders.filter(o => ['paid','processing','shipped','done'].includes(o.status));

        const revenue = paidOrders.reduce((s, o) => s + o.total_amount, 0);
        const orderCount = periodOrders.length;
        const paidCount = paidOrders.length;
        const avgOrder = paidCount > 0 ? revenue / paidCount : 0;

        // Items sold per product
        const productSales = {};
        paidOrders.forEach(o => {
            o.items?.forEach(item => {
                if (!productSales[item.product_id]) {
                    productSales[item.product_id] = { name: item.product_name, qty: 0, revenue: 0 };
                }
                productSales[item.product_id].qty += item.quantity;
                productSales[item.product_id].revenue += item.subtotal;
            });
        });
        const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

        // Monthly chart (last 6 months)
        const monthlyData = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const m = d.getMonth();
            const y = d.getFullYear();
            const monthOrders = orders.filter(o => {
                const od = new Date(o.created_at);
                return od.getMonth() === m && od.getFullYear() === y &&
                    ['paid','processing','shipped','done'].includes(o.status);
            });
            monthlyData.push({
                label: MONTH_NAMES[m],
                value: monthOrders.reduce((s, o) => s + o.total_amount, 0) / 1000, // in thousands
                count: monthOrders.length
            });
        }

        // Status breakdown
        const statusBreakdown = [
            { label: 'Pending',   value: orders.filter(o => o.status === 'pending').length,    color: '#F59E0B' },
            { label: 'Dibayar',   value: orders.filter(o => o.status === 'paid').length,       color: '#3B82F6' },
            { label: 'Diproses', value: orders.filter(o => o.status === 'processing').length,  color: '#8B5CF6' },
            { label: 'Dikirim',  value: orders.filter(o => o.status === 'shipped').length,     color: '#06B6D4' },
            { label: 'Selesai',  value: orders.filter(o => o.status === 'done').length,        color: '#10B981' },
            { label: 'Dibatal',  value: orders.filter(o => o.status === 'cancelled').length,   color: '#EF4444' },
        ];

        // Low stock
        const lowStock = products.filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock);

        return { revenue, orderCount, paidCount, avgOrder, topProducts, monthlyData, statusBreakdown, lowStock };
    }, [orders, products, periodDays]);

    const handleExportCSV = () => {
        const paid = orders.filter(o => ['paid','processing','shipped','done'].includes(o.status));
        const rows = [
            ['No Order', 'Pelanggan', 'Telepon', 'Total', 'Status', 'Tanggal'],
            ...paid.map(o => [
                o.order_number,
                o.customer_name,
                o.customer_phone,
                o.total_amount,
                o.status,
                new Date(o.created_at).toLocaleString('id-ID')
            ])
        ];
        const csv = rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url;
        a.download = `luxe-thread-report-${new Date().toISOString().slice(0,10)}.csv`;
        a.click(); URL.revokeObjectURL(url);
        setExportMsg('CSV berhasil diunduh!');
        setTimeout(() => setExportMsg(''), 3000);
    };

    const StatCard = ({ label, value, sub, color = '#C9A84C', icon }) => (
        <div style={{
            background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12,
            padding: '20px 24px', position: 'relative', overflow: 'hidden'
        }}>
            <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                background: `linear-gradient(90deg, ${color}, transparent)`
            }}/>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#6B7280', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 8 }}>
                        {label}
                    </div>
                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 700, color: '#F5F5F0', lineHeight: 1 }}>
                        {value}
                    </div>
                    {sub && <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#4B5563', marginTop: 6 }}>{sub}</div>}
                </div>
                <div style={{ fontSize: 28, opacity: 0.4 }}>{icon}</div>
            </div>
        </div>
    );

    return (
        <AdminLayout title="Laporan">
            <Head title="Laporan — Luxe Admin" />

            {/* Toast */}
            {exportMsg && (
                <div style={{
                    position: 'fixed', top: 24, right: 24, zIndex: 9999,
                    background: '#064E3B', border: '1px solid #10B981', color: '#fff',
                    padding: '12px 20px', borderRadius: 10, fontSize: 14,
                    fontFamily: 'Jost, sans-serif', boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
                }}>
                    {exportMsg}
                </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 700, color: '#C9A84C', margin: 0 }}>
                        Laporan & Analitik
                    </h1>
                    <p style={{ color: '#9CA3AF', fontFamily: 'Jost, sans-serif', fontSize: 14, margin: '4px 0 0' }}>
                        Ringkasan performa toko Luxe Thread
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    {/* Period Selector */}
                    <select value={period} onChange={e => setPeriod(e.target.value)}
                        style={{
                            background: '#1A1A1A', border: '1px solid #2A2A2A', color: '#F5F5F0',
                            padding: '10px 16px', borderRadius: 8, fontFamily: 'Jost, sans-serif',
                            fontSize: 13, cursor: 'pointer', outline: 'none'
                        }}>
                        <option value="7">7 Hari Terakhir</option>
                        <option value="30">30 Hari Terakhir</option>
                        <option value="90">90 Hari Terakhir</option>
                        <option value="365">1 Tahun</option>
                    </select>
                    <button onClick={handleExportCSV} style={{
                        background: 'rgba(201,168,76,0.1)', border: '1px solid #C9A84C',
                        color: '#C9A84C', padding: '10px 20px', borderRadius: 8,
                        fontFamily: 'Jost, sans-serif', fontSize: 13, cursor: 'pointer', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: 8
                    }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                        Export CSV
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
                <StatCard label="Pendapatan" value={fmt(stats.revenue)} sub={`${stats.paidCount} pesanan terbayar`} color="#C9A84C" icon="💰"/>
                <StatCard label="Total Pesanan" value={stats.orderCount} sub={`dalam ${period} hari terakhir`} color="#3B82F6" icon="📦"/>
                <StatCard label="Rata-rata Pesanan" value={fmt(stats.avgOrder)} sub="per transaksi" color="#10B981" icon="📊"/>
                <StatCard label="Produk Stok Rendah" value={stats.lowStock.length} sub="stok ≤ 5 unit" color="#EF4444" icon="⚠️"/>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 28 }}>
                {/* Revenue Bar Chart */}
                <div style={{ background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, padding: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <div>
                            <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                Pendapatan 6 Bulan
                            </div>
                            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, color: '#F5F5F0', fontWeight: 700, marginTop: 2 }}>
                                {fmt(stats.revenue)} <span style={{ fontSize: 14, color: '#6B7280', fontFamily: 'Jost' }}>total</span>
                            </div>
                        </div>
                    </div>
                    <BarChart data={stats.monthlyData} height={130}/>
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 8 }}>
                        {stats.monthlyData.map((d, i) => (
                            <div key={i} style={{ textAlign: 'center', fontFamily: 'Jost, sans-serif' }}>
                                <div style={{ fontSize: 12, color: '#F5F5F0', fontWeight: 700 }}>
                                    {d.count}
                                </div>
                                <div style={{ fontSize: 10, color: '#4B5563' }}>order</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Status Donut */}
                <div style={{ background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, padding: 24 }}>
                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
                        Status Pesanan
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                        <DonutChart segments={stats.statusBreakdown} size={120}/>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {stats.statusBreakdown.map((seg, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color }}/>
                                    <span style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#9CA3AF' }}>{seg.label}</span>
                                </div>
                                <span style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#F5F5F0', fontWeight: 700 }}>
                                    {seg.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Row: Top Products + Low Stock */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* Top Products */}
                <div style={{ background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, padding: 24 }}>
                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
                        Produk Terlaris
                    </div>
                    {stats.topProducts.length === 0 ? (
                        <div style={{ color: '#4B5563', fontFamily: 'Jost, sans-serif', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
                            Belum ada penjualan
                        </div>
                    ) : (
                        stats.topProducts.map((p, i) => {
                            const maxRev = stats.topProducts[0]?.revenue || 1;
                            return (
                                <div key={i} style={{ marginBottom: 14 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{
                                                width: 20, height: 20, borderRadius: '50%',
                                                background: i === 0 ? '#C9A84C' : '#1A1A1A',
                                                border: `1px solid ${i === 0 ? '#C9A84C' : '#2A2A2A'}`,
                                                color: i === 0 ? '#0A0A0A' : '#6B7280',
                                                fontSize: 10, fontWeight: 700,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontFamily: 'Jost, sans-serif'
                                            }}>
                                                {i + 1}
                                            </span>
                                            <span style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#E5E7EB' }}>
                                                {p.name}
                                            </span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#C9A84C', fontWeight: 700 }}>
                                                {fmt(p.revenue)}
                                            </div>
                                            <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#6B7280' }}>
                                                {p.qty} terjual
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ height: 4, background: '#1A1A1A', borderRadius: 2 }}>
                                        <div style={{
                                            height: '100%', borderRadius: 2,
                                            width: `${(p.revenue / maxRev) * 100}%`,
                                            background: 'linear-gradient(90deg, #C9A84C, #7A6030)',
                                            transition: 'width 0.6s ease'
                                        }}/>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Low Stock Alert */}
                <div style={{ background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, padding: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#EF4444', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                            ⚠ Stok Hampir Habis
                        </div>
                        <span style={{
                            background: 'rgba(239,68,68,0.15)', border: '1px solid #EF4444',
                            color: '#EF4444', fontSize: 11, padding: '2px 8px', borderRadius: 10,
                            fontFamily: 'Jost, sans-serif', fontWeight: 700
                        }}>
                            {stats.lowStock.length} produk
                        </span>
                    </div>
                    {stats.lowStock.length === 0 ? (
                        <div style={{ color: '#10B981', fontFamily: 'Jost, sans-serif', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
                            ✓ Semua stok aman
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {stats.lowStock.map((p, i) => (
                                <div key={i} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '10px 12px', background: '#0D0D0D',
                                    border: `1px solid ${p.stock === 0 ? '#7F1D1D' : '#1E1E1E'}`,
                                    borderRadius: 8
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <img src={p.image} alt={p.name}
                                            style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 6 }}
                                        />
                                        <div>
                                            <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#E5E7EB', fontWeight: 600 }}>
                                                {p.name}
                                            </div>
                                            <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#6B7280' }}>
                                                SKU: {p.sku}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{
                                        fontFamily: 'Jost, sans-serif', fontWeight: 800, fontSize: 16,
                                        color: p.stock === 0 ? '#EF4444' : '#F59E0B'
                                    }}>
                                        {p.stock === 0 ? 'HABIS' : `${p.stock}`}
                                        {p.stock > 0 && <span style={{ fontSize: 11, fontWeight: 400, color: '#6B7280' }}> unit</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                select option { background: #111111 !important; color: #F5F5F0 !important; }
            `}</style>
        </AdminLayout>
    );
}
