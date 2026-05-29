import { Head } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { mockDb } from '@/mockDb';

export default function CategoriesIndex() {
    const [categories, setCategories] = useState([]);
    
    // CRUD state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editId, setEditId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = () => {
        const list = mockDb.getCategories();
        // Sort by sort_order
        list.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        setCategories(list);
    };

    const handleCreate = (e) => {
        e.preventDefault();
        if (!name.trim()) return alert('Nama kategori wajib diisi');

        mockDb.saveCategory({
            name: name.trim(),
            description: description.trim()
        });

        setName('');
        setDescription('');
        loadCategories();
    };

    const handleStartEdit = (cat) => {
        setEditId(cat.id);
        setEditName(cat.name);
        setEditDescription(cat.description || '');
    };

    const handleCancelEdit = () => {
        setEditId(null);
        setEditName('');
        setEditDescription('');
    };

    const handleSaveEdit = (e) => {
        e.preventDefault();
        if (!editName.trim()) return alert('Nama kategori wajib diisi');

        const cat = categories.find(c => c.id === editId);
        if (cat) {
            mockDb.saveCategory({
                ...cat,
                name: editName.trim(),
                description: editDescription.trim()
            });
        }

        handleCancelEdit();
        loadCategories();
    };

    const handleDelete = (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
            mockDb.deleteCategory(id);
            loadCategories();
        }
    };

    // Move order up/down
    const handleMove = (index, direction) => {
        const newList = [...categories];
        const targetIndex = index + direction;
        
        if (targetIndex < 0 || targetIndex >= newList.length) return;
        
        // Swap elements
        const temp = newList[index];
        newList[index] = newList[targetIndex];
        newList[targetIndex] = temp;
        
        // Re-assign sort_orders
        newList.forEach((cat, idx) => {
            cat.sort_order = idx + 1;
        });

        mockDb.updateCategoriesOrder(newList);
        setCategories(newList);
    };

    return (
        <AdminLayout title="Kategori">
            <Head title="Manajemen Kategori — Luxe Thread" />

            <div className="mb-6">
                <h2 className="text-white font-display text-2xl font-light">Kategori Produk</h2>
                <p className="text-silver text-xs font-body mt-1">Mengatur kelompok produk dan urutan tampilnya di toko</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* CREATE / EDIT FORM */}
                <div className="bg-charcoal border border-iron rounded-2xl p-6 h-fit">
                    {editId ? (
                        <form onSubmit={handleSaveEdit} className="space-y-4">
                            <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40 mb-4">Ubah Kategori</h3>
                            <div className="form-group">
                                <label className="form-label text-[10px]">Nama Kategori</label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={e => setEditName(e.target.value)}
                                    placeholder="Contoh: Dress"
                                    className="form-input text-xs"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label text-[10px]">Deskripsi</label>
                                <textarea
                                    rows={3}
                                    value={editDescription}
                                    onChange={e => setEditDescription(e.target.value)}
                                    placeholder="Keterangan singkat kategori..."
                                    className="form-input text-xs resize-none"
                                />
                            </div>
                            <div className="flex gap-2 pt-2">
                                <button type="submit" className="btn-primary btn-sm flex-1 text-center justify-center">Simpan</button>
                                <button type="button" onClick={handleCancelEdit} className="btn-secondary btn-sm flex-1 text-center justify-center">Batal</button>
                            </div>
                        </form>
                    ) : (
                        <form onSubmit={handleCreate} className="space-y-4">
                            <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40 mb-4">Tambah Kategori Baru</h3>
                            <div className="form-group">
                                <label className="form-label text-[10px]">Nama Kategori</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Contoh: Outer"
                                    className="form-input text-xs"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label text-[10px]">Deskripsi</label>
                                <textarea
                                    rows={3}
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    placeholder="Keterangan singkat kategori..."
                                    className="form-input text-xs resize-none"
                                />
                            </div>
                            <button type="submit" className="btn-primary btn-sm w-full text-center justify-center mt-2">
                                + Tambah Kategori
                            </button>
                        </form>
                    )}
                </div>

                {/* CATEGORIES LIST TABLE & SORTING */}
                <div className="bg-charcoal border border-iron rounded-2xl p-6 lg:col-span-2">
                    <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40 mb-5">Daftar Kategori</h3>
                    
                    {categories.length === 0 ? (
                        <p className="text-dim text-xs font-body text-center py-12">Belum ada kategori yang dibuat.</p>
                    ) : (
                        <div className="space-y-3">
                            {categories.map((cat, index) => (
                                <div
                                    key={cat.id}
                                    className="flex items-center justify-between bg-graphite/40 border border-iron rounded-xl p-4 group hover:border-gold-muted/40 transition-colors"
                                >
                                    <div className="min-w-0 pr-4">
                                        <div className="flex items-center gap-3">
                                            <span className="font-mono text-dim text-xs">#{index + 1}</span>
                                            <h4 className="text-white font-medium text-sm font-body truncate">{cat.name}</h4>
                                            <span className="text-[10px] bg-iron px-2 py-0.5 rounded text-silver uppercase font-mono tracking-wider">{cat.slug}</span>
                                        </div>
                                        {cat.description && (
                                            <p className="text-silver text-xs font-body mt-1 leading-relaxed truncate max-w-[400px]">
                                                {cat.description}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 shrink-0">
                                        {/* Ordering Buttons */}
                                        <div className="flex flex-col sm:flex-row gap-1">
                                            <button
                                                onClick={() => handleMove(index, -1)}
                                                disabled={index === 0}
                                                className="w-7 h-7 bg-graphite hover:bg-iron rounded flex items-center justify-center text-silver hover:text-white transition-colors disabled:opacity-20 disabled:hover:bg-graphite"
                                                title="Pindahkan ke atas"
                                            >
                                                ▲
                                            </button>
                                            <button
                                                onClick={() => handleMove(index, 1)}
                                                disabled={index === categories.length - 1}
                                                className="w-7 h-7 bg-graphite hover:bg-iron rounded flex items-center justify-center text-silver hover:text-white transition-colors disabled:opacity-20 disabled:hover:bg-graphite"
                                                title="Pindahkan ke bawah"
                                            >
                                                ▼
                                            </button>
                                        </div>

                                        <div className="h-6 w-px bg-iron" />

                                        {/* Edit & Delete */}
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleStartEdit(cat)}
                                                className="text-gold hover:text-gold-light text-xs font-medium"
                                            >
                                                Ubah
                                            </button>
                                            <button
                                                onClick={() => handleDelete(cat.id)}
                                                className="text-red-400 hover:text-red-300 text-xs font-medium"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
