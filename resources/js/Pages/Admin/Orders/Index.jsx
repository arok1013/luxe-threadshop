import React, { useState, useEffect, useMemo } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { mockDb } from '@/mockDb';

const STATUS_TABS = ['all', 'pending', 'paid', 'processing', 'shipped', 'done', 'cancelled'];

const STATUS_CONFIG = {
    pending:    { label: 'Pending',    color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
    paid:       { label: 'Dibayar',   color: '#3B82F6', bg: 'rgba(59,130,246,0.15)' },
    processing: { label: 'Diproses',  color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)' },
    shipped:    { label: 'Dikirim',   color: '#06B6D4', bg: 'rgba(6,182,212,0.15)'  },
    done:       { label: 'Selesai',   color: '#10B981', bg: 'rgba(16,185,129,0.15)' },
    cancelled:  { label: 'Dibatal',   color: '#EF4444', bg: 'rgba(239,68,68,0.15)'  },
};

const STATUS_FLOW = ['pending', 'paid', 'processing', 'shipped', 'done'];

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Baru saja';
    if (m < 60) return `${m} menit lalu`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} jam lalu`;
    return `${Math.floor(h / 24)} hari lalu`;
};

export default function OrdersIndex() {
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState([]);
    const [expandedId, setExpandedId] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        setOrders(mockDb.getOrders());
    }, []);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const filtered = useMemo(() => {
        let list = [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        if (activeTab !== 'all') list = list.filter(o => o.status === activeTab);
        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(o =>
                o.order_number.toLowerCase().includes(q) ||
                o.customer_name.toLowerCase().includes(q) ||
                o.customer_phone?.includes(q)
            );
        }
        return list;
    }, [orders, activeTab, search]);

    const tabCount = (tab) => tab === 'all' ? orders.length : orders.filter(o => o.status === tab).length;

    const handleStatusChange = (orderId, newStatus) => {
        setUpdatingId(orderId);
        setTimeout(() => {
            const updated = mockDb.updateOrderStatus(orderId, newStatus);
            setOrders(updated);
            setUpdatingId(null);
            showToast(`Status pesanan diperbarui ke "${STATUS_CONFIG[newStatus]?.label}"`);
        }, 300);
    };

    const handleDelete = (orderId) => {
        if (!confirm('Hapus pesanan ini?')) return;
        const updated = mockDb.deleteOrder(orderId);
        setOrders(updated);
        setSelectedIds(prev => prev.filter(id => id !== orderId));
        showToast('Pesanan dihapus.', 'error');
    };

    const handleBulkDelete = () => {
        if (!selectedIds.length || !confirm(`Hapus ${selectedIds.length} pesanan?`)) return;
        let current = mockDb.getOrders();
        selectedIds.forEach(id => { current = current.filter(o => o.id !== id); });
        localStorage.setItem('luxe_orders', JSON.stringify(current));
        setOrders(current);
        setSelectedIds([]);
        showToast(`${selectedIds.length} pesanan dihapus.`, 'error');
    };

    const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    const toggleAll = () => setSelectedIds(selectedIds.length === filtered.length ? [] : filtered.map(o => o.id));

    return (
        <AdminLayout title="Manajemen Pesanan">
            <Head title="Pesanan — Luxe Admin" />

            {/* Toast */}
            {toast && (
                <div style={{
                    position: 'fixed', top: 24, right: 24, zIndex: 9999,
                    background: toast.type === 'error' ? '#7F1D1D' : '#064E3B',
                    border: `1px solid ${toast.type === 'error' ? '#EF4444' : '#10B981'}`,
                    color: '#fff', padding: '12px 20px', borderRadius: 10,
                    fontSize: 14, fontFamily: 'Jost, sans-serif',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                    animation: 'fadeInDown 0.3s ease'
                }}>
                    {toast.msg}
                </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 700, color: '#C9A84C', margin: 0 }}>
                        Manajemen Pesanan
                    </h1>
                    <p style={{ color: '#9CA3AF', fontFamily: 'Jost, sans-serif', fontSize: 14, margin: '4px 0 0' }}>
                        {orders.length} total pesanan terdaftar
                    </p>
                </div>
                {selectedIds.length > 0 && (
                    <button onClick={handleBulkDelete} style={{
                        background: 'rgba(239,68,68,0.15)', border: '1px solid #EF4444', color: '#EF4444',
                        padding: '10px 20px', borderRadius: 8, fontFamily: 'Jost, sans-serif',
                        fontSize: 14, cursor: 'pointer', fontWeight: 600
                    }}>
                        Hapus {selectedIds.length} Terpilih
                    </button>
                )}
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 20 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2"
                    style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}>
                    <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
                <input
                    type="text" placeholder="Cari nomor pesanan, nama, atau nomor HP..."
                    value={search} onChange={e => setSearch(e.target.value)}
                    style={{
                        width: '100%', background: '#1A1A1A', border: '1px solid #2A2A2A',
                        color: '#F5F5F0', padding: '11px 14px 11px 40px', borderRadius: 8,
                        fontFamily: 'Jost, sans-serif', fontSize: 14, boxSizing: 'border-box',
                        outline: 'none'
                    }}
                />
            </div>

            {/* Status Tabs */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
                {STATUS_TABS.map(tab => {
                    const cfg = STATUS_CONFIG[tab];
                    const isActive = activeTab === tab;
                    return (
                        <button key={tab} onClick={() => setActiveTab(tab)} style={{
                            whiteSpace: 'nowrap',
                            padding: '8px 16px', borderRadius: 20, fontSize: 13,
                            fontFamily: 'Jost, sans-serif', fontWeight: 600, cursor: 'pointer',
                            border: isActive
                                ? `1px solid ${cfg?.color || '#C9A84C'}`
                                : '1px solid #2A2A2A',
                            background: isActive
                                ? (cfg?.bg || 'rgba(201,168,76,0.15)')
                                : 'transparent',
                            color: isActive ? (cfg?.color || '#C9A84C') : '#6B7280',
                            transition: 'all 0.2s ease'
                        }}>
                            {tab === 'all' ? 'Semua' : STATUS_CONFIG[tab]?.label}
                            <span style={{
                                marginLeft: 6, background: isActive ? (cfg?.color || '#C9A84C') : '#2A2A2A',
                                color: isActive ? '#0A0A0A' : '#6B7280',
                                borderRadius: 10, padding: '1px 7px', fontSize: 11
                            }}>
                                {tabCount(tab)}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Table */}
            <div style={{
                background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, overflow: 'hidden'
            }}>
                {/* Table Header */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 1fr 1fr 120px 120px 160px 80px',
                    gap: 0, padding: '12px 20px',
                    background: '#0D0D0D', borderBottom: '1px solid #1E1E1E',
                    color: '#6B7280', fontSize: 11, fontFamily: 'Jost, sans-serif',
                    fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase'
                }}>
                    <div>
                        <input type="checkbox"
                            checked={filtered.length > 0 && selectedIds.length === filtered.length}
                            onChange={toggleAll}
                            style={{ cursor: 'pointer', accentColor: '#C9A84C' }}
                        />
                    </div>
                    <div>Pesanan</div>
                    <div>Pelanggan</div>
                    <div>Total</div>
                    <div>Metode</div>
                    <div>Status</div>
                    <div>Aksi</div>
                </div>

                {filtered.length === 0 ? (
                    <div style={{ padding: '60px 20px', textAlign: 'center', color: '#4B5563', fontFamily: 'Jost, sans-serif' }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                        <div style={{ fontSize: 16 }}>Tidak ada pesanan ditemukan</div>
                    </div>
                ) : (
                    filtered.map((order, idx) => {
                        const cfg = STATUS_CONFIG[order.status] || {};
                        const isSelected = selectedIds.includes(order.id);
                        const isExpanded = expandedId === order.id;
                        const isUpdating = updatingId === order.id;

                        return (
                            <React.Fragment key={order.id}>
                                <div
                                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '40px 1fr 1fr 120px 120px 160px 80px',
                                        gap: 0, padding: '16px 20px',
                                        borderBottom: '1px solid #1A1A1A',
                                        background: isSelected ? 'rgba(201,168,76,0.04)' : (idx % 2 === 0 ? '#111111' : '#0F0F0F'),
                                        cursor: 'pointer',
                                        transition: 'background 0.2s ease',
                                        alignItems: 'center',
                                        opacity: isUpdating ? 0.6 : 1,
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,168,76,0.06)'}
                                    onMouseLeave={e => e.currentTarget.style.background = isSelected ? 'rgba(201,168,76,0.04)' : (idx % 2 === 0 ? '#111111' : '#0F0F0F')}
                                >
                                    {/* Checkbox */}
                                    <div onClick={e => { e.stopPropagation(); toggleSelect(order.id); }}>
                                        <input type="checkbox" checked={isSelected}
                                            onChange={() => toggleSelect(order.id)}
                                            style={{ cursor: 'pointer', accentColor: '#C9A84C' }}
                                        />
                                    </div>

                                    {/* Order Info */}
                                    <div>
                                        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, fontWeight: 700, color: '#C9A84C' }}>
                                            {order.order_number}
                                        </div>
                                        <div style={{ color: '#6B7280', fontSize: 12, marginTop: 2 }}>
                                            {timeAgo(order.created_at)} · {order.items?.length || 0} item
                                        </div>
                                    </div>

                                    {/* Customer */}
                                    <div>
                                        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#F5F5F0', fontWeight: 600 }}>
                                            {order.customer_name}
                                        </div>
                                        <div style={{ color: '#6B7280', fontSize: 12, marginTop: 2 }}>
                                            {order.customer_phone}
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, fontWeight: 700, color: '#F5F5F0' }}>
                                        {fmt(order.total_amount)}
                                    </div>

                                    {/* Payment Method */}
                                    <div>
                                        <span style={{
                                            background: '#1A1A1A', border: '1px solid #2A2A2A',
                                            padding: '3px 10px', borderRadius: 6,
                                            fontSize: 12, fontFamily: 'Jost, sans-serif',
                                            color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em'
                                        }}>
                                            {order.payment_method || 'QRIS'}
                                        </span>
                                    </div>

                                    {/* Status Dropdown */}
                                    <div onClick={e => e.stopPropagation()}>
                                        <select
                                            value={order.status}
                                            onChange={e => handleStatusChange(order.id, e.target.value)}
                                            style={{
                                                background: cfg.bg, border: `1px solid ${cfg.color}`,
                                                color: cfg.color, padding: '5px 10px', borderRadius: 6,
                                                fontFamily: 'Jost, sans-serif', fontSize: 12, fontWeight: 700,
                                                cursor: 'pointer', outline: 'none', width: '100%'
                                            }}
                                        >
                                            {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                                                <option key={key} value={key} style={{ background: '#111', color: '#fff' }}>
                                                    {val.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Actions */}
                                    <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                                        <button
                                            onClick={() => setExpandedId(isExpanded ? null : order.id)}
                                            title="Detail"
                                            style={{
                                                background: isExpanded ? 'rgba(201,168,76,0.2)' : '#1A1A1A',
                                                border: `1px solid ${isExpanded ? '#C9A84C' : '#2A2A2A'}`,
                                                color: isExpanded ? '#C9A84C' : '#9CA3AF',
                                                width: 32, height: 32, borderRadius: 6,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(order.id)}
                                            title="Hapus"
                                            style={{
                                                background: '#1A1A1A', border: '1px solid #2A2A2A',
                                                color: '#EF4444', width: 32, height: 32, borderRadius: 6,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Detail */}
                                {isExpanded && (
                                    <div style={{
                                        background: '#0D0D0D', borderBottom: '1px solid #1A1A1A',
                                        padding: '20px 60px 24px'
                                    }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
                                            {/* Shipping Info */}
                                            <div>
                                                <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                                                    Info Pengiriman
                                                </div>
                                                <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#E5E7EB', lineHeight: 1.8 }}>
                                                    <div>{order.shipping_address}</div>
                                                    <div>{order.shipping_city}, {order.shipping_province} {order.shipping_postal}</div>
                                                    {order.shipping_notes && (
                                                        <div style={{ color: '#9CA3AF', marginTop: 6, fontStyle: 'italic' }}>
                                                            📝 {order.shipping_notes}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Order Items */}
                                            <div>
                                                <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                                                    Item Pesanan
                                                </div>
                                                {order.items?.map((item, i) => (
                                                    <div key={i} style={{
                                                        display: 'flex', justifyContent: 'space-between',
                                                        padding: '6px 0', borderBottom: '1px solid #1A1A1A',
                                                        fontFamily: 'Jost, sans-serif', fontSize: 13
                                                    }}>
                                                        <div>
                                                            <div style={{ color: '#F5F5F0' }}>{item.product_name}</div>
                                                            <div style={{ color: '#6B7280', fontSize: 12 }}>
                                                                {item.variant_size} · {item.variant_color_name} · ×{item.quantity}
                                                            </div>
                                                        </div>
                                                        <div style={{ color: '#C9A84C', fontWeight: 700 }}>{fmt(item.subtotal)}</div>
                                                    </div>
                                                ))}
                                                <div style={{ marginTop: 8, fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#9CA3AF' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <span>Subtotal</span><span>{fmt(order.subtotal)}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <span>Ongkir</span><span>{fmt(order.shipping_cost)}</span>
                                                    </div>
                                                    {order.discount_amount > 0 && (
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10B981' }}>
                                                            <span>Diskon</span><span>-{fmt(order.discount_amount)}</span>
                                                        </div>
                                                    )}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#F5F5F0', fontWeight: 700, marginTop: 4, borderTop: '1px solid #1A1A1A', paddingTop: 6 }}>
                                                        <span>Total</span><span style={{ color: '#C9A84C' }}>{fmt(order.total_amount)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Payment Proof + Actions */}
                                            <div>
                                                <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                                                    Bukti Pembayaran
                                                </div>
                                                {order.payment_proof ? (
                                                    <img src={order.payment_proof} alt="bukti"
                                                        style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1px solid #2A2A2A' }}
                                                    />
                                                ) : (
                                                    <div style={{ color: '#4B5563', fontSize: 13, fontFamily: 'Jost, sans-serif' }}>Belum ada bukti</div>
                                                )}
                                                <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                                        Ubah Status Cepat
                                                    </div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                                        {STATUS_FLOW.map(s => (
                                                            <button key={s} onClick={() => handleStatusChange(order.id, s)}
                                                                style={{
                                                                    padding: '5px 10px', borderRadius: 6, fontSize: 11,
                                                                    fontFamily: 'Jost, sans-serif', cursor: 'pointer', fontWeight: 700,
                                                                    background: order.status === s ? STATUS_CONFIG[s].bg : 'transparent',
                                                                    border: `1px solid ${order.status === s ? STATUS_CONFIG[s].color : '#2A2A2A'}`,
                                                                    color: order.status === s ? STATUS_CONFIG[s].color : '#6B7280',
                                                                    transition: 'all 0.2s'
                                                                }}
                                                            >
                                                                {STATUS_CONFIG[s]?.label}
                                                            </button>
                                                        ))}
                                                        <button onClick={() => handleStatusChange(order.id, 'cancelled')}
                                                            style={{
                                                                padding: '5px 10px', borderRadius: 6, fontSize: 11,
                                                                fontFamily: 'Jost, sans-serif', cursor: 'pointer', fontWeight: 700,
                                                                background: order.status === 'cancelled' ? 'rgba(239,68,68,0.15)' : 'transparent',
                                                                border: `1px solid ${order.status === 'cancelled' ? '#EF4444' : '#2A2A2A'}`,
                                                                color: order.status === 'cancelled' ? '#EF4444' : '#6B7280',
                                                            }}
                                                        >
                                                            Batalkan
                                                        </button>
                                                    </div>
                                                    <a
                                                        href={`https://wa.me/${order.customer_phone?.replace(/\D/g,'')}?text=Halo%20${encodeURIComponent(order.customer_name)}%2C%20pesanan%20Anda%20${encodeURIComponent(order.order_number)}%20sedang%20kami%20proses.`}
                                                        target="_blank" rel="noreferrer"
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: 6,
                                                            background: 'rgba(37,211,102,0.12)', border: '1px solid #25D366',
                                                            color: '#25D366', padding: '7px 14px', borderRadius: 8,
                                                            fontSize: 12, fontFamily: 'Jost, sans-serif', fontWeight: 700,
                                                            textDecoration: 'none', marginTop: 4
                                                        }}
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                                                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.535 5.858L.057 23.807l6.102-1.6A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.853 0-3.597-.498-5.107-1.363l-.366-.217-3.793.994.999-3.7-.239-.381C2.454 15.557 2 13.836 2 12 2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                                                        </svg>
                                                        Hubungi via WA
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })
                )}
            </div>

            <style>{`
                @keyframes fadeInDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                select option { background: #111111 !important; color: #F5F5F0 !important; }
            `}</style>
        </AdminLayout>
    );
}
