import { Head, Link } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

const PRESET_IMAGES = [
    { name: 'Blouse Sutra', url: 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=700&auto=format&fit=crop&q=80' },
    { name: 'Celana Palazzo', url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=700&auto=format&fit=crop&q=80' },
    { name: 'Linen Dress', url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&auto=format&fit=crop&q=80' },
    { name: 'Blazer Crop', url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&auto=format&fit=crop&q=80' },
    { name: 'Luxe Bag', url: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=700&auto=format&fit=crop&q=80' },
    { name: 'Slip Dress', url: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80' },
    { name: 'Knitwear Ribbed', url: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop&q=80' },
    { name: 'Silk Cami', url: 'https://images.unsplash.com/photo-1532347231146-80afc9e3df2b?w=700&auto=format&fit=crop&q=80' }
];

const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
const SHOE_SIZES = ['EU: 35.5', 'EU: 36', 'EU: 37', 'EU: 37.5', 'EU: 38', 'EU: 38.5', 'EU: 39', 'EU: 40', 'EU: 40.5', 'EU: 41', 'EU: 42', 'EU: 42.5'];

export default function ProductsForm({ isEdit, id, productId, dbProduct = null, dbCategories = [] }) {
    const editId = id || productId || dbProduct?.id;
    const categories = useMemo(() => dbCategories, [dbCategories]);
    const title = isEdit || editId ? 'Ubah Produk' : 'Tambah Produk';

    // State form
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [sku, setSku] = useState('');
    const [price, setPrice] = useState('');
    const [originalPrice, setOriginalPrice] = useState('');
    const [stock, setStock] = useState('');
    const [weight, setWeight] = useState('');
    const [selectedSizes, setSelectedSizes] = useState([]);
    
    // Color picking
    const [colors, setColors] = useState([]);
    const [colorHex, setColorHex] = useState('#000000');
    const [colorName, setColorName] = useState('');

    // Image handling
    const [image, setImage] = useState('');
    const [images, setImages] = useState([]);

    const [description, setDescription] = useState('');
    const [isFeatured, setIsFeatured] = useState(false);
    const [isActive, setIsActive] = useState(true);

    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const availableSizes = category === 'sepatu' ? SHOE_SIZES : CLOTHING_SIZES;

    // Load product for Edit mode
    useEffect(() => {
        if ((isEdit || editId) && dbProduct) {
            const product = dbProduct;
            if (product) {
                setName(product.name || '');
                setCategory(product.category || '');
                setSku(product.sku || '');
                setPrice(product.price || '');
                setOriginalPrice(product.originalPrice || product.original_price || '');
                setStock(product.stock || 0);
                setWeight(product.weight || '');
                setSelectedSizes(product.sizes || []);
                setColors(product.colors || []);
                setImage(product.image || '');
                setImages(product.images || []);
                setDescription(product.description || '');
                setIsFeatured(product.is_featured === true || product.is_featured === 1);
                setIsActive(product.is_active === true || product.is_active === 1);
            }
        }
    }, [isEdit, editId, dbProduct]);

    const getCsrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    // Helpers
    const handleGenerateSku = () => {
        const catCode = category ? category.slice(0, 3).toUpperCase() : 'PROD';
        const rand = Math.floor(100 + Math.random() * 900);
        setSku(`LT-${catCode}-${rand}`);
    };

    const normalizeHex = (value) => {
        const cleaned = value.trim().replace(/[^0-9a-fA-F#]/g, '');
        if (!cleaned) return '#';
        return cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
    };

    const isValidHex = (value) => /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);

    const handleColorHexChange = (value) => {
        setColorHex(normalizeHex(value).slice(0, 7));
    };

    const handleAddColor = () => {
        if (!isValidHex(colorHex)) {
            alert('Hex code warna harus valid, contoh: #000000 atau #FFF');
            return;
        }
        if (!colorHex || !colorName.trim()) {
            alert('Silakan masukkan nama warna terlebih dahulu');
            return;
        }
        if (colors.some(c => c.hex.toLowerCase() === colorHex.toLowerCase())) {
            alert('Warna tersebut sudah ditambahkan');
            return;
        }
        setColors(prev => [...prev, { hex: colorHex, name: colorName.trim() }]);
        setColorName('');
    };

    const handleRemoveColor = (hex) => {
        setColors(prev => prev.filter(c => c.hex !== hex));
    };

    const handleSizeToggle = (size) => {
        setSelectedSizes(prev => 
            prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
        );
    };

    const handleSelectPreset = (url) => {
        setImage(url);
        if (!images.includes(url)) {
            setImages(prev => [...prev, url]);
        }
    };

    const handleAddImage = (url) => {
        if (url && !images.includes(url)) {
            setImages(prev => [...prev, url]);
        }
    };

    const handleRemoveImage = (url) => {
        setImages(prev => prev.filter(img => img !== url));
        if (image === url) {
            setImage(images.find(img => img !== url) || '');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!name.trim()) return alert('Nama produk wajib diisi');
        if (!category) return alert('Kategori wajib dipilih');
        if (!price) return alert('Harga wajib diisi');
        if (!stock && stock !== 0) return alert('Stok wajib diisi');
        if (selectedSizes.length === 0) return alert('Pilih minimal satu ukuran yang tersedia');
        if (!image) return alert('Pilih atau masukkan minimal satu foto produk');

        setLoading(true);

        const productData = {
            id: editId ? Number(editId) : undefined,
            name: name.trim(),
            category,
            sku: sku.trim() || undefined,
            price: Number(price),
            original_price: originalPrice ? Number(originalPrice) : null,
            stock: Number(stock),
            weight: weight ? Number(weight) : null,
            sizes: selectedSizes,
            colors: colors.length > 0 ? colors : [{ hex: '#000000', name: 'Hitam' }],
            image,
            images: images.length > 0 ? images : [image],
            description,
            is_featured: isFeatured ? 1 : 0,
            is_active: isActive ? 1 : 0
        };

        try {
            const response = await fetch('/api/products/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                },
                body: JSON.stringify(productData),
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal menyimpan produk');
            }

            setLoading(false);
            setSuccessMsg(editId ? 'Produk berhasil diperbarui!' : 'Produk baru berhasil ditambahkan!');
            
            setTimeout(() => {
                window.location.href = '/admin/products';
            }, 1000);
        } catch (error) {
            setLoading(false);
            alert(error.message || 'Gagal menyimpan produk');
        }
    };

    return (
        <AdminLayout title={title}>
            <Head title={`${title} — Luxe Thread`} />

            <div className="flex items-center gap-3 mb-6">
                <Link href="/admin/products" className="text-silver hover:text-white transition-colors text-sm">&larr; Kembali</Link>
                <div className="h-4 w-px bg-iron" />
                <h2 className="text-white font-display text-2xl font-light">{title}</h2>
            </div>

            {successMsg && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-6 flex items-center gap-3 text-green-400 text-sm font-body animate-slide-up">
                    <span>✓</span>
                    <span>{successMsg}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LEFT: MAIN FORM DATA */}
                <div className="lg:col-span-2 space-y-6">
                    {/* INFORMASI PRODUK */}
                    <div className="bg-charcoal border border-iron rounded-2xl p-6 space-y-5">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40">Informasi Produk</h3>
                        
                        <div className="form-group">
                            <label className="form-label" htmlFor="name">Nama Produk <span className="text-red-500">*</span></label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Contoh: Silk Wrap Blouse"
                                className="form-input text-sm"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="form-group">
                                <label className="form-label" htmlFor="category">Kategori <span className="text-red-500">*</span></label>
                                <select
                                    id="category"
                                    value={category}
                                    onChange={e => setCategory(e.target.value)}
                                    className="form-input text-sm"
                                    required
                                >
                                    <option value="">Pilih Kategori</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.slug}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="sku">SKU (Stock Keeping Unit)</label>
                                <div className="flex gap-2">
                                    <input
                                        id="sku"
                                        type="text"
                                        value={sku}
                                        onChange={e => setSku(e.target.value)}
                                        placeholder="LT-BLS-001"
                                        className="form-input text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleGenerateSku}
                                        className="bg-graphite hover:bg-iron border border-iron text-gold text-xs px-3 py-1.5 rounded-xl transition-all"
                                    >
                                        Auto
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="form-group">
                                <label className="form-label" htmlFor="price">Harga Jual (Rupiah) <span className="text-red-500">*</span></label>
                                <input
                                    id="price"
                                    type="number"
                                    value={price}
                                    onChange={e => setPrice(e.target.value)}
                                    placeholder="285000"
                                    className="form-input text-sm"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="originalPrice">Harga Coret (Diskon - Opsional)</label>
                                <input
                                    id="originalPrice"
                                    type="number"
                                    value={originalPrice}
                                    onChange={e => setOriginalPrice(e.target.value)}
                                    placeholder="350000"
                                    className="form-input text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="form-group">
                                <label className="form-label" htmlFor="stock">Stok Toko <span className="text-red-500">*</span></label>
                                <input
                                    id="stock"
                                    type="number"
                                    value={stock}
                                    onChange={e => setStock(e.target.value)}
                                    placeholder="10"
                                    className="form-input text-sm"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="weight">Berat Produk (gram)</label>
                                <input
                                    id="weight"
                                    type="number"
                                    value={weight}
                                    onChange={e => setWeight(e.target.value)}
                                    placeholder="250"
                                    className="form-input text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* DETAIL VARIASI */}
                    <div className="bg-charcoal border border-iron rounded-2xl p-6 space-y-5">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40">Variasi Produk</h3>
                        
                        {/* Sizes */}
                        <div className="form-group">
                            <label className="form-label mb-3">Ukuran yang Tersedia <span className="text-red-500">*</span></label>
                            <div className="flex flex-wrap gap-2">
                                {availableSizes.map(size => {
                                    const selected = selectedSizes.includes(size);
                                    return (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => handleSizeToggle(size)}
                                            className={`w-12 h-12 rounded-xl text-xs font-body font-medium border transition-all ${
                                                selected
                                                    ? 'bg-gold border-gold text-obsidian shadow-gold font-bold'
                                                    : 'border-iron text-silver bg-graphite hover:border-gold hover:text-gold'
                                            }`}
                                        >
                                            {size}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Colors */}
                        <div className="form-group">
                            <label className="form-label mb-3">Pilihan Warna</label>
                            <div className="flex flex-col sm:flex-row gap-3 items-end mb-4">
                                <div className="flex-1 w-full grid grid-cols-3 gap-3">
                                    <div className="col-span-1">
                                        <label className="text-[10px] text-silver block mb-1">Hex Code</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={isValidHex(colorHex) ? colorHex : '#000000'}
                                                onChange={e => handleColorHexChange(e.target.value)}
                                                className="w-10 h-10 rounded bg-transparent border border-iron cursor-pointer shrink-0"
                                                title="Pilih warna"
                                            />
                                            <input
                                                type="text"
                                                value={colorHex}
                                                onChange={e => handleColorHexChange(e.target.value)}
                                                onBlur={e => {
                                                    const normalized = normalizeHex(e.target.value);
                                                    setColorHex(isValidHex(normalized) ? normalized.toUpperCase() : '#000000');
                                                }}
                                                placeholder="#000000"
                                                className="form-input text-xs h-10 font-mono uppercase"
                                                maxLength={7}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-[10px] text-silver block mb-1">Nama Warna</label>
                                        <input
                                            type="text"
                                            value={colorName}
                                            onChange={e => setColorName(e.target.value)}
                                            placeholder="Contoh: Hitam Satin"
                                            className="form-input text-xs h-10"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddColor}
                                    className="bg-gold hover:bg-gold-light text-obsidian text-xs font-bold py-2.5 px-4 rounded-xl transition-all w-full sm:w-auto shrink-0 h-10"
                                >
                                    + Tambah
                                </button>
                            </div>

                            {/* Added Colors List */}
                            {colors.length === 0 ? (
                                <p className="text-dim text-xs font-body">Belum ada warna terpilih. Default akan diset ke Hitam.</p>
                            ) : (
                                <div className="flex flex-wrap gap-2.5">
                                    {colors.map(c => (
                                        <div
                                            key={c.hex}
                                            className="flex items-center gap-2 bg-graphite border border-iron rounded-full pl-2 pr-3 py-1 text-xs"
                                        >
                                            <span className="w-3.5 h-3.5 rounded-full border border-iron/40" style={{ backgroundColor: c.hex }} />
                                            <span className="text-white">{c.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveColor(c.hex)}
                                                className="text-red-400 hover:text-red-300 text-sm ml-1 font-bold leading-none"
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* DESKRIPSI */}
                    <div className="bg-charcoal border border-iron rounded-2xl p-6">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40 mb-5">Deskripsi Produk</h3>
                        <div className="form-group">
                            <textarea
                                id="description"
                                rows={6}
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Tuliskan detail deskripsi, detail bahan, detail ukuran, dan perawatan produk..."
                                className="form-input text-sm resize-none font-body leading-relaxed"
                            />
                        </div>
                    </div>
                </div>

                {/* RIGHT: PHOTO & PUBLISH */}
                <div className="space-y-6">
                    {/* FOTO PRODUK */}
                    <div className="bg-charcoal border border-iron rounded-2xl p-6 space-y-5">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40">Foto Produk</h3>
                        
                        {/* Preview and Text Input */}
                        <div className="form-group">
                            <label className="form-label">Link URL Gambar Utama <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={image}
                                onChange={e => handleSelectPreset(e.target.value)}
                                placeholder="https://images.unsplash.com/photo-..."
                                className="form-input text-xs"
                            />
                        </div>

                        {/* Presets Grid */}
                        <div>
                            <label className="text-[10px] text-silver block mb-2 font-medium uppercase tracking-wider">Preset Model Indah (Unsplash)</label>
                            <div className="grid grid-cols-4 gap-2">
                                {PRESET_IMAGES.map((preset, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleSelectPreset(preset.url)}
                                        className={`relative aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                                            image === preset.url ? 'border-gold scale-95 shadow-gold' : 'border-iron hover:border-gold-muted'
                                        }`}
                                        title={preset.name}
                                    >
                                        <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Gallery Preview */}
                        {images.length > 0 && (
                            <div>
                                <label className="text-[10px] text-silver block mb-2 font-medium uppercase tracking-wider">Galeri Foto ({images.length})</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {images.map((img, idx) => (
                                        <div key={idx} className="relative aspect-[3/4] rounded-lg overflow-hidden border border-iron group bg-graphite">
                                            <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                                            {image === img && (
                                                <div className="absolute top-1 left-1 bg-gold text-obsidian text-[8px] px-1 rounded font-bold uppercase tracking-wider">
                                                    Cover
                                                </div>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveImage(img)}
                                                className="absolute top-1 right-1 bg-black/70 hover:bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs transition-colors"
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* PUBLISH CONFIG */}
                    <div className="bg-charcoal border border-iron rounded-2xl p-6 space-y-6">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40">Status Publikasi</h3>
                        
                        <div className="flex items-center justify-between">
                            <div className="pr-4">
                                <p className="text-sm font-semibold text-white font-body">Status Aktif</p>
                                <p className="text-[10px] text-silver mt-1">Produk dapat dicari dan dibeli di storefront toko</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsActive(!isActive)}
                                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none ${isActive ? 'bg-gold' : 'bg-iron'}`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-obsidian transition-transform duration-200 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="pr-4">
                                <p className="text-sm font-semibold text-white font-body">Produk Unggulan (Featured)</p>
                                <p className="text-[10px] text-silver mt-1">Tampilkan di slider atau bagian rekomendasi utama beranda</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsFeatured(!isFeatured)}
                                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none ${isFeatured ? 'bg-gold' : 'bg-iron'}`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-obsidian transition-transform duration-200 ${isFeatured ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                        <div className="border-t border-iron/40 pt-6 flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary btn-lg w-full justify-center text-sm font-bold"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                                        </svg>
                                        Menyimpan...
                                    </span>
                                ) : (
                                    editId ? 'Perbarui Produk' : 'Terbitkan Produk'
                                )}
                            </button>
                            <Link
                                href="/admin/products"
                                className="btn-secondary btn-lg w-full text-center justify-center text-xs tracking-widest uppercase font-semibold"
                            >
                                Batalkan
                            </Link>
                        </div>
                    </div>
                </div>

            </form>
        </AdminLayout>
    );
}
