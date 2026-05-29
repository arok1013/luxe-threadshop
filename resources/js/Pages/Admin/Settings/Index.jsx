import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { mockDb } from '@/mockDb';

const Section = ({ title, children }) => (
    <div style={{ background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, padding: 28, marginBottom: 20 }}>
        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#C9A84C', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #1E1E1E' }}>
            {title}
        </div>
        {children}
    </div>
);

const Field = ({ label, children }) => (
    <div style={{ marginBottom: 18 }}>
        <label style={{ display: 'block', fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#9CA3AF', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
            {label}
        </label>
        {children}
    </div>
);

const inputStyle = {
    width: '100%', background: '#0D0D0D', border: '1px solid #2A2A2A',
    color: '#F5F5F0', padding: '10px 14px', borderRadius: 8,
    fontFamily: 'Jost, sans-serif', fontSize: 14, boxSizing: 'border-box',
    outline: 'none', transition: 'border-color 0.2s'
};

export default function SettingsIndex() {
    const [form, setForm] = useState({
        store_name: '',
        store_tagline: '',
        store_whatsapp: '',
        qris_image: '',
        shipping_fee_default: 15000,
        store_address: '',
        store_instagram: '',
        google_sheets_webhook_url: '',
    });
    const [adminPassword, setAdminPassword] = useState('');
    const [adminPasswordConfirm, setAdminPasswordConfirm] = useState('');
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [qrisPreview, setQrisPreview] = useState('');
    const [resetConfirm, setResetConfirm] = useState(false);

    useEffect(() => {
        const settings = mockDb.getSettings();
        setForm(prev => ({ ...prev, ...settings }));
        setQrisPreview(settings.qris_image || '');
    }, []);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const handleChange = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
        if (key === 'qris_image') setQrisPreview(value);
    };

    const handleGenerateQRIS = () => {
        if (!form.store_whatsapp) return;
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${form.store_whatsapp}&color=C9A84C`;
        handleChange('qris_image', url);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        await new Promise(r => setTimeout(r, 600));
        mockDb.saveSettings(form);
        setSaving(false);
        showToast('Pengaturan toko berhasil disimpan ✓');
    };

    const handlePasswordSave = () => {
        if (!adminPassword) { showToast('Password tidak boleh kosong', 'error'); return; }
        if (adminPassword !== adminPasswordConfirm) { showToast('Konfirmasi password tidak cocok', 'error'); return; }
        localStorage.setItem('luxe_admin_password', adminPassword);
        setAdminPassword(''); setAdminPasswordConfirm('');
        showToast('Password admin berhasil diperbarui ✓');
    };

    const handleResetAll = () => {
        if (!resetConfirm) { setResetConfirm(true); setTimeout(() => setResetConfirm(false), 4000); return; }
        ['luxe_products','luxe_categories','luxe_orders','luxe_settings','luxe_cart','luxe_admin_logged_in','luxe_admin_password','luxe_users'].forEach(k => localStorage.removeItem(k));
        showToast('Semua data direset ke default. Reload halaman...', 'error');
        setTimeout(() => window.location.reload(), 2000);
    };

    return (
        <AdminLayout title="Pengaturan">
            <Head title="Pengaturan — Luxe Admin" />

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
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, fontWeight: 700, color: '#C9A84C', margin: 0 }}>
                    Pengaturan Toko
                </h1>
                <p style={{ color: '#9CA3AF', fontFamily: 'Jost, sans-serif', fontSize: 14, margin: '4px 0 0' }}>
                    Konfigurasi identitas, pembayaran, dan kontak toko
                </p>
            </div>

            <form onSubmit={handleSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    {/* ── Kiri ── */}
                    <div>
                        {/* Identitas Toko */}
                        <Section title="🏪 Identitas Toko">
                            <Field label="Nama Toko">
                                <input type="text" value={form.store_name}
                                    onChange={e => handleChange('store_name', e.target.value)}
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>
                            <Field label="Tagline / Slogan">
                                <input type="text" value={form.store_tagline}
                                    onChange={e => handleChange('store_tagline', e.target.value)}
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>
                            <Field label="Alamat Toko">
                                <textarea rows={3} value={form.store_address}
                                    onChange={e => handleChange('store_address', e.target.value)}
                                    style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>
                            <Field label="Instagram">
                                <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#C9A84C', fontSize: 14, fontFamily: 'Jost' }}>
                                        @
                                    </span>
                                    <input type="text" value={form.store_instagram?.replace('@', '')}
                                        onChange={e => handleChange('store_instagram', '@' + e.target.value.replace('@', ''))}
                                        style={{ ...inputStyle, paddingLeft: 28 }}
                                        onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                        onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                    />
                                </div>
                            </Field>
                        </Section>

                        {/* Admin Security */}
                        <Section title="🔐 Keamanan Admin">
                            <p style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#6B7280', marginBottom: 16, marginTop: 0 }}>
                                Password default: <code style={{ color: '#C9A84C', background: '#1A1A1A', padding: '2px 6px', borderRadius: 4 }}>admin123</code>
                            </p>
                            <Field label="Password Baru">
                                <input type="password" value={adminPassword}
                                    onChange={e => setAdminPassword(e.target.value)}
                                    placeholder="Masukkan password baru..."
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>
                            <Field label="Konfirmasi Password">
                                <input type="password" value={adminPasswordConfirm}
                                    onChange={e => setAdminPasswordConfirm(e.target.value)}
                                    placeholder="Ulangi password baru..."
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>
                            <button type="button" onClick={handlePasswordSave}
                                style={{
                                    background: '#1A1A1A', border: '1px solid #2A2A2A',
                                    color: '#F5F5F0', padding: '10px 20px', borderRadius: 8,
                                    fontFamily: 'Jost, sans-serif', fontSize: 13, cursor: 'pointer', fontWeight: 600
                                }}>
                                Simpan Password
                            </button>
                        </Section>
                    </div>

                    {/* ── Kanan ── */}
                    <div>
                        {/* WhatsApp & QRIS */}
                        <Section title="💳 Pembayaran & Kontak">
                            <Field label="Nomor WhatsApp (tanpa +62)">
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#6B7280', fontSize: 14 }}>
                                            📱
                                        </span>
                                        <input type="text" value={form.store_whatsapp}
                                            onChange={e => handleChange('store_whatsapp', e.target.value)}
                                            placeholder="081234567890"
                                            style={{ ...inputStyle, paddingLeft: 36 }}
                                            onFocus={e => e.target.style.borderColor = '#25D366'}
                                            onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                        />
                                    </div>
                                    <button type="button" onClick={handleGenerateQRIS}
                                        style={{
                                            background: 'rgba(37,211,102,0.1)', border: '1px solid #25D366',
                                            color: '#25D366', padding: '10px 14px', borderRadius: 8,
                                            fontFamily: 'Jost, sans-serif', fontSize: 12, cursor: 'pointer',
                                            fontWeight: 700, whiteSpace: 'nowrap'
                                        }}>
                                        Gen QRIS
                                    </button>
                                </div>
                            </Field>

                            <Field label="URL Gambar QRIS">
                                <input type="url" value={form.qris_image}
                                    onChange={e => handleChange('qris_image', e.target.value)}
                                    placeholder="https://..."
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>

                            {/* QRIS Preview */}
                            {qrisPreview && (
                                <div style={{
                                    display: 'flex', justifyContent: 'center', margin: '16px 0',
                                    padding: 16, background: '#0D0D0D', borderRadius: 12,
                                    border: '1px solid #1E1E1E'
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <img src={qrisPreview} alt="QRIS Preview"
                                            style={{ width: 150, height: 150, objectFit: 'contain', borderRadius: 8 }}
                                            onError={e => { e.target.style.display = 'none'; }}
                                        />
                                        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#6B7280', marginTop: 8 }}>
                                            Preview QRIS
                                        </div>
                                        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#C9A84C', fontWeight: 700, marginTop: 4 }}>
                                            {form.store_name || 'Luxe Thread'}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Field label="Google Sheets Webhook URL">
                                <input type="url" value={form.google_sheets_webhook_url || ''}
                                    onChange={e => handleChange('google_sheets_webhook_url', e.target.value)}
                                    placeholder="https://script.google.com/macros/s/.../exec"
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>

                            <Field label="Ongkos Kirim Default (Rp)">
                                <input type="number" value={form.shipping_fee_default}
                                    onChange={e => handleChange('shipping_fee_default', parseInt(e.target.value) || 0)}
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = '#C9A84C'}
                                    onBlur={e => e.target.style.borderColor = '#2A2A2A'}
                                />
                            </Field>
                        </Section>

                        {/* Data Management */}
                        <Section title="🗄️ Manajemen Data">
                            <p style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#9CA3AF', marginTop: 0, marginBottom: 16, lineHeight: 1.6 }}>
                                Kelola data tersimpan di browser. Data tersimpan di <code style={{ color: '#C9A84C', background: '#1A1A1A', padding: '2px 6px', borderRadius: 4 }}>localStorage</code>.
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {[
                                    { key: 'luxe_products', label: 'Produk', icon: '👗' },
                                    { key: 'luxe_categories', label: 'Kategori', icon: '🏷️' },
                                    { key: 'luxe_orders', label: 'Pesanan', icon: '📦' },
                                ].map(item => {
                                    const data = JSON.parse(localStorage.getItem(item.key) || '[]');
                                    return (
                                        <div key={item.key} style={{
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                            padding: '12px 14px', background: '#0D0D0D',
                                            borderRadius: 8, border: '1px solid #1E1E1E'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <span style={{ fontSize: 18 }}>{item.icon}</span>
                                                <div>
                                                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#F5F5F0', fontWeight: 600 }}>
                                                        {item.label}
                                                    </div>
                                                    <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#6B7280' }}>
                                                        {Array.isArray(data) ? data.length : 0} item tersimpan
                                                    </div>
                                                </div>
                                            </div>
                                            <button type="button"
                                                onClick={() => {
                                                    if (confirm(`Reset data ${item.label}?`)) {
                                                        localStorage.removeItem(item.key);
                                                        showToast(`Data ${item.label} direset. Reload untuk efek penuh.`);
                                                    }
                                                }}
                                                style={{
                                                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                                                    color: '#EF4444', padding: '5px 12px', borderRadius: 6,
                                                    fontFamily: 'Jost, sans-serif', fontSize: 11, cursor: 'pointer', fontWeight: 700
                                                }}>
                                                Reset
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            <div style={{ marginTop: 20, padding: 16, background: '#1C0A0A', border: '1px solid #7F1D1D', borderRadius: 10 }}>
                                <div style={{ fontFamily: 'Jost, sans-serif', fontSize: 13, color: '#FCA5A5', marginBottom: 12, fontWeight: 700 }}>
                                    ⚠ Zona Berbahaya
                                </div>
                                <p style={{ fontFamily: 'Jost, sans-serif', fontSize: 12, color: '#9CA3AF', margin: '0 0 12px' }}>
                                    Menghapus semua data termasuk produk, pesanan, kategori, dan pengaturan secara permanen.
                                </p>
                                <button type="button" onClick={handleResetAll}
                                    style={{
                                        background: resetConfirm ? '#EF4444' : 'rgba(239,68,68,0.1)',
                                        border: '1px solid #EF4444', color: resetConfirm ? '#fff' : '#EF4444',
                                        padding: '10px 20px', borderRadius: 8,
                                        fontFamily: 'Jost, sans-serif', fontSize: 13, cursor: 'pointer', fontWeight: 700,
                                        transition: 'all 0.2s'
                                    }}>
                                    {resetConfirm ? '⚠ Klik sekali lagi untuk konfirmasi' : 'Reset Semua Data'}
                                </button>
                            </div>
                        </Section>
                    </div>
                </div>

                {/* Save Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                    <button type="submit" disabled={saving}
                        style={{
                            background: saving ? '#4A3B1A' : 'linear-gradient(135deg, #C9A84C, #7A6030)',
                            border: 'none', color: '#fff',
                            padding: '14px 40px', borderRadius: 10,
                            fontFamily: 'Jost, sans-serif', fontSize: 15, cursor: saving ? 'not-allowed' : 'pointer',
                            fontWeight: 700, letterSpacing: '0.05em',
                            display: 'flex', alignItems: 'center', gap: 10,
                            transition: 'all 0.3s', opacity: saving ? 0.7 : 1,
                            boxShadow: '0 4px 20px rgba(201,168,76,0.3)'
                        }}>
                        {saving ? (
                            <>
                                <div style={{
                                    width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)',
                                    borderTopColor: '#fff', borderRadius: '50%',
                                    animation: 'spin 0.8s linear infinite'
                                }}/>
                                Menyimpan...
                            </>
                        ) : (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                                    <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
                                </svg>
                                Simpan Pengaturan
                            </>
                        )}
                    </button>
                </div>
            </form>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes fadeInDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </AdminLayout>
    );
}
