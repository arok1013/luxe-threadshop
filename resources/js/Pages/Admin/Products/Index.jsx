import { Head, Link } from '@inertiajs/react';
import { useState, useMemo, useEffect } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

const normalizeProduct = (product) => ({
    ...product,
    originalPrice: product.originalPrice ?? product.original_price,
    images: product.images || [],
    colors: product.colors || [],
    sizes: product.sizes || [],
});

export default function ProductsIndex({ dbProducts = [], dbCategories = [] }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [stockFilter, setStockFilter] = useState('');
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        setProducts(dbProducts.map(normalizeProduct));
        setCategories(dbCategories);
    }, [dbProducts, dbCategories]);

    const getCsrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const saveProduct = async (product) => {
        const response = await fetch('/api/products/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
                'Accept': 'application/json',
            },
            body: JSON.stringify(product),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Gagal menyimpan produk');
        return normalizeProduct(result.product);
    };

    const deleteProduct = async (id) => {
        const response = await fetch('/api/products/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
                'Accept': 'application/json',
            },
            body: JSON.stringify({ id }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Gagal menghapus produk');
    };

    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
            const matchesCategory = !selectedCategory || p.category === selectedCategory;
            let matchesStock = true;
            if (stockFilter === 'low_stock') matchesStock = p.stock > 0 && p.stock <= 5;
            else if (stockFilter === 'out_of_stock') matchesStock = p.stock === 0;
            return matchesSearch && matchesCategory && matchesStock;
        });
    }, [products, search, selectedCategory, stockFilter]);

    const fmt = (p) => `Rp ${p.toLocaleString('id-ID')}`;

    // Toggles
    const handleToggleActive = async (id) => {
        const product = products.find(p => p.id === id);
        if (product) {
            const updated = { ...product, is_active: product.is_active ? 0 : 1 };
            const saved = await saveProduct(updated);
            setProducts(prev => prev.map(p => p.id === id ? saved : p));
        }
    };

    const handleToggleFeatured = async (id) => {
        const product = products.find(p => p.id === id);
        if (product) {
            const updated = { ...product, is_featured: product.is_featured ? 0 : 1 };
            const saved = await saveProduct(updated);
            setProducts(prev => prev.map(p => p.id === id ? saved : p));
        }
    };

    // Delete
    const handleDelete = async (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
            await deleteProduct(id);
            setProducts(prev => prev.filter(product => product.id !== id));
            setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
        }
    };

    // Bulk actions
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(filteredProducts.map(p => p.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        if (confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.length} produk terpilih?`)) {
            await Promise.all(selectedIds.map(id => deleteProduct(id)));
            setProducts(prev => prev.filter(product => !selectedIds.includes(product.id)));
            setSelectedIds([]);
        }
    };

    const handleBulkToggleActive = async (status) => {
        const updated = await Promise.all(selectedIds.map(id => {
            const product = products.find(p => p.id === id);
            return product ? saveProduct({ ...product, is_active: status }) : null;
        }));
        const savedById = new Map(updated.filter(Boolean).map(product => [product.id, product]));
        setProducts(prev => prev.map(product => savedById.get(product.id) || product));
        setSelectedIds([]);
    };

    return (
        <AdminLayout title="Produk">
            <Head title="Manajemen Produk — Luxe Thread" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-white font-display text-2xl font-light">Katalog Produk</h2>
                    <p className="text-silver text-xs font-body mt-1">Mengelola produk, stok, harga, dan publikasi toko</p>
                </div>
                <Link
                    href="/admin/products/create"
                    className="btn-primary flex items-center justify-center gap-2 py-2.5 px-5 text-sm"
                >
                    <span>+</span> Tambah Produk Baru
                </Link>
            </div>

            {/* FILTERS & SEARCH */}
            <div className="bg-charcoal border border-iron rounded-2xl p-5 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="form-group sm:col-span-2">
                        <label className="form-label text-[10px]">Cari Produk</label>
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nama atau SKU..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="form-input text-xs"
                        />
                    </div>
                    {/* Category Filter */}
                    <div className="form-group">
                        <label className="form-label text-[10px]">Kategori</label>
                        <select
                            value={selectedCategory}
                            onChange={e => setSelectedCategory(e.target.value)}
                            className="form-input text-xs"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.slug}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    {/* Stock Filter */}
                    <div className="form-group">
                        <label className="form-label text-[10px]">Stok</label>
                        <select
                            value={stockFilter}
                            onChange={e => setStockFilter(e.target.value)}
                            className="form-input text-xs"
                        >
                            <option value="">Semua Status Stok</option>
                            <option value="low_stock">Stok Menipis (1 - 5)</option>
                            <option value="out_of_stock">Stok Habis (0)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* BULK ACTIONS BAR */}
            {selectedIds.length > 0 && (
                <div className="bg-gold/10 border border-gold/30 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3 animate-slide-up">
                    <span className="text-xs font-body font-semibold text-gold">
                        {selectedIds.length} produk dipilih
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleBulkToggleActive(1)}
                            className="bg-charcoal border border-iron hover:border-gold text-white text-xs px-3 py-1.5 rounded-lg transition-all"
                        >
                            Aktifkan
                        </button>
                        <button
                            onClick={() => handleBulkToggleActive(0)}
                            className="bg-charcoal border border-iron hover:border-gold text-white text-xs px-3 py-1.5 rounded-lg transition-all"
                        >
                            Nonaktifkan
                        </button>
                        <button
                            onClick={handleBulkDelete}
                            className="bg-red-500/10 border border-red-500/30 hover:border-red-500 text-red-400 text-xs px-3 py-1.5 rounded-lg transition-all"
                        >
                            Hapus Terpilih
                        </button>
                    </div>
                </div>
            )}

            {/* DATATABLE */}
            <div className="bg-charcoal border border-iron rounded-2xl overflow-hidden shadow-elevated">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-iron text-[10px] font-body tracking-wider text-silver uppercase bg-black/10">
                                <th className="py-4 px-5 w-10">
                                    <input
                                        type="checkbox"
                                        checked={filteredProducts.length > 0 && selectedIds.length === filteredProducts.length}
                                        onChange={handleSelectAll}
                                        className="rounded bg-graphite border-iron text-gold focus:ring-gold"
                                    />
                                </th>
                                <th className="py-4 px-3 font-semibold">SKU</th>
                                <th className="py-4 px-3 font-semibold">Produk</th>
                                <th className="py-4 px-3 font-semibold">Kategori</th>
                                <th className="py-4 px-3 font-semibold">Harga</th>
                                <th className="py-4 px-3 font-semibold">Stok</th>
                                <th className="py-4 px-3 font-semibold text-center">Unggulan</th>
                                <th className="py-4 px-3 font-semibold text-center">Aktif</th>
                                <th className="py-4 px-5 font-semibold text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="text-xs font-body text-silver">
                            {filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-dim font-body">
                                        Tidak ada produk ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map(product => (
                                    <tr key={product.id} className="border-b border-iron/40 hover:bg-white/1 last:border-0">
                                        <td className="py-4 px-5">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(product.id)}
                                                onChange={() => handleSelectOne(product.id)}
                                                className="rounded bg-graphite border-iron text-gold focus:ring-gold"
                                            />
                                        </td>
                                        <td className="py-4 px-3 font-mono tracking-wider">{product.sku || '-'}</td>
                                        <td className="py-4 px-3">
                                            <div className="flex items-center gap-3">
                                                <img src={product.image} alt={product.name} className="w-10 h-12 rounded object-cover border border-iron bg-graphite" />
                                                <span className="text-white font-medium truncate max-w-[200px]">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-3 uppercase text-[10px] tracking-wider">{product.category}</td>
                                        <td className="py-4 px-3 text-white font-medium">{fmt(product.price)}</td>
                                        <td className="py-4 px-3">
                                            <span className={`font-mono font-bold px-1.5 py-0.5 rounded ${product.stock === 0 ? 'text-red-500 bg-red-500/10' : product.stock <= 5 ? 'text-amber-500 bg-amber-500/10' : 'text-silver'}`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="py-4 px-3 text-center">
                                            <button
                                                onClick={() => handleToggleFeatured(product.id)}
                                                className="text-lg transition-transform active:scale-95"
                                            >
                                                {product.is_featured ? '⭐' : '☆'}
                                            </button>
                                        </td>
                                        <td className="py-4 px-3 text-center">
                                            <button
                                                onClick={() => handleToggleActive(product.id)}
                                                className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 outline-none ${product.is_active ? 'bg-gold' : 'bg-iron'}`}
                                            >
                                                <div className={`w-4 h-4 rounded-full bg-obsidian transition-transform duration-200 ${product.is_active ? 'translate-x-4' : 'translate-x-0'}`} />
                                            </button>
                                        </td>
                                        <td className="py-4 px-5 text-right space-x-3">
                                            <Link
                                                href={`/admin/products/${product.id}/edit`}
                                                className="text-gold hover:text-gold-light transition-colors text-xs font-semibold"
                                            >
                                                Ubah
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="text-red-400 hover:text-red-300 transition-colors text-xs font-semibold"
                                            >
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
