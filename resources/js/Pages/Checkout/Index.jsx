import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { useCart } from '@/Layouts/AppLayout';
import { mockDb } from '@/mockDb';
import axios from 'axios';

const STEPS = [
    { id: 1, label: 'Data Pemesan' },
    { id: 2, label: 'Alamat' },
    { id: 3, label: 'Pembayaran' },
];

const PROVINCES = ['Aceh','Bali','Bangka Belitung','Banten','Bengkulu','DI Yogyakarta','DKI Jakarta','Gorontalo','Jambi','Jawa Barat','Jawa Tengah','Jawa Timur','Kalimantan Barat','Kalimantan Selatan','Kalimantan Tengah','Kalimantan Timur','Kalimantan Utara','Kepulauan Riau','Lampung','Maluku','Maluku Utara','Nusa Tenggara Barat','Nusa Tenggara Timur','Papua','Papua Barat','Riau','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tengah','Sulawesi Tenggara','Sulawesi Utara','Sumatera Barat','Sumatera Selatan','Sumatera Utara'];

// Step Progress Indicator
function StepIndicator({ currentStep }) {
    return (
        <div className="flex items-center justify-center gap-0 py-8">
            {STEPS.map((step, i) => (
                <div key={step.id} className="flex items-center">
                    <div className="flex flex-col items-center">
                        <div className={`step-circle ${currentStep > step.id ? 'step-circle--done' : currentStep === step.id ? 'step-circle--active' : 'step-circle--pending'}`}>
                            {currentStep > step.id ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                            ) : step.id}
                        </div>
                        <span className={`text-[10px] font-body tracking-widest uppercase mt-2 ${currentStep >= step.id ? 'text-gold' : 'text-dim'}`}>{step.label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                        <div className={`step-line mx-4 mb-5 ${currentStep > step.id ? 'step-line--done' : ''}`} />
                    )}
                </div>
            ))}
        </div>
    );
}

// Input Field Component
const InputField = ({ label, id, required, error, children }) => (
    <div className="form-group">
        <label htmlFor={id} className="form-label">
            {label} {required && <span className="required">*</span>}
        </label>
        {children}
        {error && <p className="form-error">{error}</p>}
    </div>
);

// Order Summary (Right Panel)
function OrderSummary({ cart, subtotal, shippingCost, total }) {
    const fmt = (p) => `Rp ${p.toLocaleString('id-ID')}`;
    return (
        <div className="card p-5 sticky top-24">
            <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase mb-4">Ringkasan Pesanan</h3>
            <div className="space-y-3 mb-4">
                {cart.map((item, i) => (
                    <div key={i} className="flex gap-3">
                        <div className="w-14 h-16 rounded-lg overflow-hidden bg-graphite border border-iron shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-xs font-body font-medium truncate">{item.name}</p>
                            <p className="text-dim text-[10px] font-body mt-0.5">{item.size} • ×{item.qty || 1}</p>
                            <p className="text-gold text-xs font-body font-semibold mt-1">{fmt(item.price * (item.qty || 1))}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className="border-t border-iron pt-4 space-y-2 text-sm font-body">
                <div className="flex justify-between text-silver">
                    <span>Subtotal</span><span className="text-white">{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between text-silver">
                    <span>Ongkir</span><span className="text-white">{fmt(shippingCost)}</span>
                </div>
            </div>
            <div className="border-t border-iron mt-3 pt-3 flex justify-between font-body">
                <span className="text-cream font-semibold text-sm uppercase tracking-wider">Total</span>
                <span className="text-white font-bold text-xl">{fmt(total)}</span>
            </div>
        </div>
    );
}

export default function Checkout() {
    const { props: pageProps } = usePage();
    const serverSettings = pageProps.settings;
    const { cart, clearCart } = useCart();
    const [step, setStep] = useState(1);
    const [orderNumber, setOrderNumber] = useState('');

    const settings = useMemo(() => serverSettings || mockDb.getSettings(), [serverSettings]);
    let whatsappNumber = settings.store_whatsapp || '6281226696721';
    if (whatsappNumber.startsWith('0')) whatsappNumber = '62' + whatsappNumber.substring(1);
    
    const qrisImage = settings.qris_image || 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=081226696721';
    
    const SHIPPING_COST = Number(settings.shipping_fee_default) || 15000;
    const subtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
    const total = subtotal + SHIPPING_COST;

    // Form state
    const [form, setForm] = useState({
        name: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        province: '',
        postal: '',
        notes: '',
    });
    const [errors, setErrors] = useState({});
    const [uploadedFile, setUploadedFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);

    const setField = (key, val) => {
        setForm(prev => ({ ...prev, [key]: val }));
        if (errors[key]) setErrors(prev => { const e = {...prev}; delete e[key]; return e; });
    };

    const validateStep1 = () => {
        const e = {};
        if (!form.name.trim()) e.name = 'Nama lengkap wajib diisi';
        if (!form.phone.trim()) e.phone = 'Nomor HP wajib diisi';
        else if (!/^[0-9+\-\s]{9,15}$/.test(form.phone.trim())) e.phone = 'Format nomor HP tidak valid';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const validateStep2 = () => {
        const e = {};
        if (!form.address.trim()) e.address = 'Alamat wajib diisi';
        if (!form.city.trim()) e.city = 'Kota wajib diisi';
        if (!form.province) e.province = 'Provinsi wajib dipilih';
        if (!form.postal.trim()) e.postal = 'Kode pos wajib diisi';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleNext = () => {
        if (step === 1 && !validateStep1()) return;
        if (step === 2 && !validateStep2()) return;
        setStep(s => s + 1);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        
        // Construct order data
        const orderData = {
            customer_name: form.name,
            customer_phone: form.phone,
            customer_email: form.email,
            shipping_address: form.address,
            shipping_city: form.city,
            shipping_province: form.province,
            shipping_postal: form.postal,
            shipping_notes: form.notes,
            subtotal: subtotal,
            shipping_cost: SHIPPING_COST,
            discount_amount: 0,
            total_amount: total,
            payment_method: 'qris',
            payment_proof: null, // File upload via API needs FormData, but we simulate it for now
            items: cart.map((item, idx) => ({
                id: idx + 1,
                product_id: item.id,
                product_name: item.name,
                variant_size: item.size,
                variant_color: item.color,
                variant_color_name: item.colorName || 'Default',
                quantity: item.qty || 1,
                unit_price: item.price,
                subtotal: item.price * (item.qty || 1)
            }))
        };

        try {
            const response = await axios.post('/checkout', orderData, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            if (response.data.success) {
                setOrderNumber(response.data.order.order_number);
                setOrderComplete(true);
                clearCart();
            } else {
                alert('Gagal menyimpan pesanan: ' + response.data.message);
            }
        } catch (error) {
            console.error(error);
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                if (error.response.status === 422) {
                    const errors = error.response.data.errors;
                    const firstError = Object.values(errors)[0][0];
                    alert('Validasi gagal: ' + firstError);
                } else if (error.response.status === 419) {
                    alert('Sesi telah habis (CSRF token tidak valid). Silakan muat ulang halaman ini.');
                } else {
                    alert('Gagal menyimpan pesanan: ' + (error.response.data.message || 'Error internal server.'));
                }
            } else {
                alert('Terjadi kesalahan koneksi saat menyimpan pesanan.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Build raw message (not encoded) for display
    const buildRawMessage = () => {
        const items = cart.map(i =>
            `  • ${i.name}${ i.size ? ` (${i.size})` : ''}${i.color ? ` / ${i.colorName || i.color}` : ''} × ${i.qty || 1} = Rp ${(i.price * (i.qty || 1)).toLocaleString('id-ID')}`
        ).join('\n');
        const subtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
        const shippingCost = SHIPPING_COST;
        return (
`Halo Luxe Thread! 👋

Saya ingin konfirmasi pembayaran pesanan berikut:

━━━━━━━━━━━━━━━━━━━━━━
📦 NO. PESANAN: ${orderNumber}
━━━━━━━━━━━━━━━━━━━━━━

👤 DATA PEMESAN
Nama     : ${form.name}
No. HP   : ${form.phone}${form.email ? `\nEmail    : ${form.email}` : ''}

📍 ALAMAT PENGIRIMAN
${form.address}
${form.city}, ${form.province} ${form.postal}${form.notes ? `\nCatatan  : ${form.notes}` : ''}

🛍️ DETAIL PESANAN
${items}

──────────────────────
Subtotal : Rp ${subtotal.toLocaleString('id-ID')}
Ongkir   : Rp ${shippingCost.toLocaleString('id-ID')}
💰 TOTAL  : Rp ${total.toLocaleString('id-ID')}
──────────────────────

💳 Metode Pembayaran : QRIS

Saya telah melakukan pembayaran dan bukti transfer terlampir. Mohon segera dikonfirmasi. Terima kasih! 🙏`
        );
    };

    const getWAMessage = () => encodeURIComponent(buildRawMessage());

    // SUCCESS PAGE
    if (orderComplete) {
        return (
            <AppLayout>
                <Head title="Pesanan Berhasil — Luxe Thread" />
                <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
                    <div className="max-w-lg w-full text-center">
                        {/* Animated check */}
                        <div className="relative w-28 h-28 mx-auto mb-8">
                            <div className="absolute inset-0 rounded-full animate-pulse-gold" style={{ background: 'rgba(201,168,76,0.15)' }} />
                            <div className="absolute inset-3 rounded-full bg-gradient-gold flex items-center justify-center">
                                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="3" strokeLinecap="round">
                                    <polyline points="20 6 9 17 4 12"/>
                                </svg>
                            </div>
                        </div>

                        <p className="section-subtitle mb-2 tracking-[0.4em]">Terima Kasih!</p>
                        <h1 className="font-display text-5xl text-white mb-3">Pesanan Diterima</h1>
                        <p className="text-silver font-body text-sm mb-6 leading-relaxed">
                            Pesanan Anda telah kami terima. Silakan lakukan pembayaran dan konfirmasi via WhatsApp untuk segera diproses.
                        </p>

                        {/* Order Summary Card */}
                        <div className="bg-charcoal border border-iron rounded-2xl p-6 mb-6 text-left">
                            <p className="text-silver text-xs font-body tracking-widest uppercase mb-2">Nomor Pesanan</p>
                            <p className="font-mono text-2xl text-gold font-bold tracking-wider">{orderNumber}</p>
                            <div className="mt-4 pt-4 border-t border-iron space-y-2 text-sm font-body">
                                <div className="flex justify-between">
                                    <span className="text-silver">Nama</span>
                                    <span className="text-white">{form.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-silver">No. HP</span>
                                    <span className="text-white">{form.phone}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-silver">Total</span>
                                    <span className="text-gold font-semibold">Rp {total.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-silver">Metode Bayar</span>
                                    <span className="text-white">QRIS</span>
                                </div>
                            </div>
                        </div>

                        {/* WA Message Template Preview */}
                        <WAMessagePreview
                            message={buildRawMessage()}
                            waUrl={`https://wa.me/${whatsappNumber}?text=${getWAMessage()}`}
                        />

                        <div className="flex flex-col sm:flex-row gap-3 mt-6">
                            <a
                                href={`https://wa.me/${whatsappNumber}?text=${getWAMessage()}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary btn-full text-center justify-center"
                                style={{ gap: 8, display: 'flex', alignItems: 'center' }}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.555 4.116 1.524 5.847L.058 23.942l6.261-1.641A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.898 0-3.668-.487-5.21-1.342l-.373-.221-3.865 1.014.975-3.77-.243-.386A9.938 9.938 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
                                Kirim Konfirmasi via WhatsApp
                            </a>
                            <Link href="/" className="btn-secondary btn-full text-center justify-center">
                                Kembali ke Beranda
                            </Link>
                        </div>

                        <p className="text-dim text-xs font-body mt-5">
                            Simpan nomor pesanan Anda. Pesanan akan diproses setelah pembayaran dikonfirmasi.
                        </p>
                    </div>
                </div>
            </AppLayout>
        );
    }



    return (
        <AppLayout>
            <Head title="Checkout — Luxe Thread" />

            {/* Header */}
            <div className="py-8 text-center bg-charcoal" style={{ borderBottom: '1px solid rgba(201,168,76,0.1)' }}>
                <p className="section-subtitle mb-1 tracking-[0.4em]">Pemesanan</p>
                <h1 className="section-title">Checkout</h1>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
                <StepIndicator currentStep={step} />

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* FORM */}
                    <div className="flex-1">
                        {/* STEP 1 */}
                        {step === 1 && (
                            <div className="card p-6 md:p-8 animate-fade-in">
                                <h2 className="text-white font-body font-semibold text-sm tracking-widest uppercase mb-6">Data Pemesan</h2>
                                <div className="space-y-5">
                                    <InputField label="Nama Lengkap" id="name" required error={errors.name}>
                                        <input id="name" type="text" value={form.name} onChange={e => setField('name', e.target.value)} placeholder="Masukkan nama lengkap" className={`form-input ${errors.name ? 'form-input--error' : ''}`} />
                                    </InputField>
                                    <InputField label="Nomor HP / WhatsApp" id="phone" required error={errors.phone}>
                                        <input id="phone" type="tel" value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="Contoh: 08123456789" className={`form-input ${errors.phone ? 'form-input--error' : ''}`} />
                                        <p className="form-help">Nomor ini akan digunakan untuk konfirmasi pesanan via WhatsApp</p>
                                    </InputField>
                                    <InputField label="Alamat Email" id="email" error={errors.email}>
                                        <input id="email" type="email" value={form.email} onChange={e => setField('email', e.target.value)} placeholder="email@contoh.com (opsional)" className="form-input" />
                                    </InputField>
                                </div>
                                <div className="mt-8">
                                    <button onClick={handleNext} className="btn-primary btn-full">
                                        Lanjut ke Alamat →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2 */}
                        {step === 2 && (
                            <div className="card p-6 md:p-8 animate-fade-in">
                                <h2 className="text-white font-body font-semibold text-sm tracking-widest uppercase mb-6">Alamat Pengiriman</h2>
                                <div className="space-y-5">
                                    <InputField label="Alamat Lengkap" id="address" required error={errors.address}>
                                        <textarea id="address" rows={3} value={form.address} onChange={e => setField('address', e.target.value)} placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan..." className={`form-input resize-none ${errors.address ? 'form-input--error' : ''}`} />
                                    </InputField>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <InputField label="Kota / Kabupaten" id="city" required error={errors.city}>
                                            <input id="city" type="text" value={form.city} onChange={e => setField('city', e.target.value)} placeholder="Nama kota/kabupaten" className={`form-input ${errors.city ? 'form-input--error' : ''}`} />
                                        </InputField>
                                        <InputField label="Provinsi" id="province" required error={errors.province}>
                                            <select id="province" value={form.province} onChange={e => setField('province', e.target.value)} className={`form-input ${errors.province ? 'form-input--error' : ''}`}>
                                                <option value="">Pilih Provinsi</option>
                                                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                                            </select>
                                        </InputField>
                                    </div>
                                    <InputField label="Kode Pos" id="postal" required error={errors.postal}>
                                        <input id="postal" type="text" value={form.postal} onChange={e => setField('postal', e.target.value)} placeholder="Contoh: 60271" maxLength={5} className={`form-input ${errors.postal ? 'form-input--error' : ''}`} />
                                    </InputField>
                                    <InputField label="Catatan untuk Kurir" id="notes">
                                        <textarea id="notes" rows={2} value={form.notes} onChange={e => setField('notes', e.target.value)} placeholder="Contoh: Titip di pos satpam, jangan dibunyikan... (opsional)" className="form-input resize-none" />
                                    </InputField>
                                </div>
                                <div className="flex gap-3 mt-8">
                                    <button onClick={() => setStep(1)} className="btn-ghost btn-sm">← Kembali</button>
                                    <button onClick={handleNext} className="btn-primary flex-1">Lanjut ke Pembayaran →</button>
                                </div>
                            </div>
                        )}

                        {/* STEP 3 */}
                        {step === 3 && (
                            <div className="space-y-4 animate-fade-in">
                                {/* Review Data */}
                                <div className="card p-5">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase">Data Pemesan</h3>
                                        <button onClick={() => setStep(1)} className="text-gold text-xs font-body hover:text-gold-light transition-colors">Edit</button>
                                    </div>
                                    <div className="space-y-1.5 text-sm font-body">
                                        <p className="text-white font-medium">{form.name}</p>
                                        <p className="text-silver">{form.phone}</p>
                                        {form.email && <p className="text-silver">{form.email}</p>}
                                    </div>
                                </div>
                                <div className="card p-5">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase">Alamat Pengiriman</h3>
                                        <button onClick={() => setStep(2)} className="text-gold text-xs font-body hover:text-gold-light transition-colors">Edit</button>
                                    </div>
                                    <div className="text-sm font-body text-silver leading-relaxed">
                                        <p>{form.address}</p>
                                        <p>{form.city}, {form.province} {form.postal}</p>
                                        {form.notes && <p className="text-dim mt-1 italic">Catatan: {form.notes}</p>}
                                    </div>
                                </div>

                                {/* QRIS Payment */}
                                <div className="card p-5">
                                    <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase mb-4">Pembayaran QRIS</h3>
                                    <div className="flex flex-col sm:flex-row items-center gap-6">
                                        {/* QR Code placeholder */}
                                        <div className="w-40 h-40 bg-white rounded-2xl flex items-center justify-center p-3 shrink-0 shadow-gold">
                                            <img src={qrisImage} alt="QRIS" className="w-full h-full object-contain rounded" />
                                        </div>
                                        <div className="flex-1 text-center sm:text-left">
                                            <span className="inline-block bg-gold text-obsidian text-[10px] font-bold tracking-[0.25em] uppercase px-3 py-1 rounded-full font-body mb-3">QRIS Universal</span>
                                            <p className="text-white font-body font-bold text-2xl mb-1">Rp {total.toLocaleString('id-ID')}</p>
                                            <p className="text-silver text-xs font-body leading-relaxed">
                                                Scan QR code di atas menggunakan aplikasi m-banking atau e-wallet apapun (GoPay, OVO, Dana, BCA, Mandiri, dll)
                                            </p>
                                            <div className="mt-3 space-y-1 text-xs font-body text-dim">
                                                <p>• Bayar sesuai nominal yang tertera</p>
                                                <p>• Screenshot bukti pembayaran</p>
                                                <p>• Klik konfirmasi via WhatsApp</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Upload Proof */}
                                <div className="card p-5">
                                    <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase mb-3">Upload Bukti Pembayaran <span className="text-dim normal-case tracking-normal">(opsional)</span></h3>
                                    <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-iron rounded-xl cursor-pointer hover:border-gold-muted transition-colors duration-300 group">
                                        <input type="file" className="hidden" accept="image/*" onChange={e => setUploadedFile(e.target.files[0])} />
                                        {uploadedFile ? (
                                            <div className="text-center">
                                                <p className="text-gold text-sm font-body">✓ {uploadedFile.name}</p>
                                                <p className="text-dim text-xs font-body mt-1">Klik untuk ganti file</p>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <p className="text-2xl mb-1 group-hover:scale-110 transition-transform duration-300">📷</p>
                                                <p className="text-silver text-sm font-body">Klik atau drag & drop gambar</p>
                                                <p className="text-dim text-xs font-body mt-0.5">JPG, PNG, max 2MB</p>
                                            </div>
                                        )}
                                    </label>
                                </div>

                                {/* Submit */}
                                <div className="flex gap-3">
                                    <button onClick={() => setStep(2)} className="btn-ghost btn-sm">← Kembali</button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        className="btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <span className="flex items-center gap-2">
                                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                                                Memproses...
                                            </span>
                                        ) : 'Konfirmasi Pembayaran via WhatsApp →'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* SIDEBAR SUMMARY */}
                    <div className="lg:w-80">
                        <OrderSummary cart={cart} subtotal={subtotal} shippingCost={SHIPPING_COST} total={total} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
