import { Head, usePage } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function UsersIndex() {
    const { dbUsers, auth } = usePage().props;
    const currentUser = auth?.user;

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');

    // Form state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [editId, setEditId] = useState(null);

    // UX state
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        setUsers([...(dbUsers || [])].sort((a, b) => b.id - a.id));
    }, [dbUsers]);

    const getCsrfToken = () => {
        return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    };

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const handleCreateOrUpdate = async (e) => {
        e.preventDefault();

        if (!name.trim()) return showToast('Nama wajib diisi', 'error');
        if (!email.trim()) return showToast('Email wajib diisi', 'error');

        // Password validation
        if (!editId) {
            // Creation requires password
            if (!password) {
                return showToast('Password wajib diisi untuk pengguna baru', 'error');
            }
            if (password.length < 6) {
                return showToast('Password minimal 6 karakter', 'error');
            }
            if (password !== passwordConfirm) {
                return showToast('Konfirmasi password tidak sesuai', 'error');
            }
        } else {
            // Update allows empty password
            if (password && password.length < 6) {
                return showToast('Password minimal 6 karakter jika ingin diubah', 'error');
            }
            if (password && password !== passwordConfirm) {
                return showToast('Konfirmasi password tidak sesuai', 'error');
            }
        }

        // Check if email already exists in the loaded database list except current user when editing.
        const emailExists = users.some(
            u => u.email.toLowerCase() === email.trim().toLowerCase() && u.id !== editId
        );
        if (emailExists) {
            return showToast('Email sudah digunakan oleh pengguna lain', 'error');
        }

        setSaving(true);

        try {
            const userData = {
                name: name.trim(),
                email: email.trim(),
            };
            if (editId) userData.id = editId;
            if (password) userData.password = password;

            const response = await fetch('/api/users/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal menyimpan data pengguna');
            }

            setUsers(previous => {
                const next = editId
                    ? previous.map(user => user.id === result.user.id ? result.user : user)
                    : [result.user, ...previous];

                return next.sort((a, b) => b.id - a.id);
            });

            showToast(
                editId ? 'Pengguna berhasil diperbarui ✓' : 'Pengguna baru berhasil ditambahkan ✓',
                'success'
            );

            // Reset form
            handleCancelEdit();
        } catch (err) {
            showToast('Gagal menyimpan data pengguna', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleStartEdit = (user) => {
        setEditId(user.id);
        setName(user.name);
        setEmail(user.email);
        setPassword('');
        setPasswordConfirm('');
    };

    const handleCancelEdit = () => {
        setEditId(null);
        setName('');
        setEmail('');
        setPassword('');
        setPasswordConfirm('');
    };

    const handleDelete = async (id, userName) => {
        if (currentUser && currentUser.id === id) {
            return showToast('Anda tidak dapat menghapus akun Anda sendiri.', 'error');
        }

        if (confirm(`Apakah Anda yakin ingin menghapus pengguna "${userName}"?`)) {
            try {
                const response = await fetch('/api/users/delete', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({ id }),
                });

                const result = await response.json();
                if (!response.ok || !result.success) {
                    throw new Error(result.message || 'Gagal menghapus pengguna');
                }

                setUsers(previous => previous.filter(user => user.id !== Number(id)));
                showToast('Pengguna berhasil dihapus', 'success');
            } catch (err) {
                showToast('Gagal menghapus pengguna', 'error');
            }
        }
    };

    // Live search filter
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const term = search.toLowerCase();
            return (
                user.name.toLowerCase().includes(term) ||
                user.email.toLowerCase().includes(term)
            );
        });
    }, [users, search]);

    // Initial avatar generator helper
    const getInitials = (fullName) => {
        if (!fullName) return 'AD';
        const parts = fullName.split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return fullName.slice(0, 2).toUpperCase();
    };

    return (
        <AdminLayout title="Pengguna">
            <Head title="Manajemen Pengguna — Luxe Thread" />

            {/* Custom Premium Toast */}
            {toast && (
                <div
                    className={`fixed top-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-xl border text-sm font-body shadow-elevated transition-all duration-300 animate-slide-in ${
                        toast.type === 'error'
                            ? 'bg-red-500/10 border-red-500/30 text-red-400'
                            : 'bg-green-500/10 border-green-500/30 text-green-400'
                    }`}
                >
                    <span className="text-base">{toast.type === 'error' ? '⚠️' : '✓'}</span>
                    <span>{toast.msg}</span>
                </div>
            )}

            {/* Header Title */}
            <div className="mb-6">
                <h2 className="text-white font-display text-2xl font-light">Kelola Pengguna</h2>
                <p className="text-silver text-xs font-body mt-1">
                    Tambahkan dan atur hak akses akun administrator untuk panel Luxe Thread
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 1. FORMULIR TAMBAH / UBAH PENGGUNA */}
                <div className="bg-charcoal border border-iron rounded-2xl p-6 h-fit relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-gold" />
                    
                    <form onSubmit={handleCreateOrUpdate} className="space-y-4">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase pb-3 border-b border-iron/40 mb-2 flex items-center justify-between">
                            <span>{editId ? 'Ubah Akun Pengguna' : 'Tambah Pengguna Baru'}</span>
                            {editId && (
                                <span className="text-[9px] bg-gold/10 text-gold border border-gold/20 px-2 py-0.5 rounded font-mono">
                                    EDIT ID #{editId}
                                </span>
                            )}
                        </h3>

                        {/* Nama Input */}
                        <div className="form-group">
                            <label className="form-label text-[10px] tracking-wider uppercase font-semibold">Nama Lengkap</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Contoh: Jane Doe"
                                className="form-input text-xs"
                                required
                            />
                        </div>

                        {/* Email Input */}
                        <div className="form-group">
                            <label className="form-label text-[10px] tracking-wider uppercase font-semibold">Alamat Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                className="form-input text-xs"
                                required
                            />
                        </div>

                        <div className="border-t border-iron/20 my-2 pt-2" />

                        {/* Password Input */}
                        <div className="form-group">
                            <label className="form-label text-[10px] tracking-wider uppercase font-semibold">
                                {editId ? 'Password Baru (Kosongkan jika tidak diubah)' : 'Kata Sandi'}
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Minimal 6 karakter..."
                                className="form-input text-xs"
                                required={!editId}
                            />
                        </div>

                        {/* Password Confirm Input */}
                        <div className="form-group">
                            <label className="form-label text-[10px] tracking-wider uppercase font-semibold">Konfirmasi Kata Sandi</label>
                            <input
                                type="password"
                                value={passwordConfirm}
                                onChange={e => setPasswordConfirm(e.target.value)}
                                placeholder="Ketik ulang kata sandi..."
                                className="form-input text-xs"
                                required={!!password || !editId}
                            />
                        </div>

                        {/* Form Buttons */}
                        <div className="flex gap-2.5 pt-4">
                            {editId ? (
                                <>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="btn-primary btn-sm flex-1 text-center justify-center font-bold tracking-wide"
                                    >
                                        {saving ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        className="btn-secondary btn-sm flex-1 text-center justify-center font-bold tracking-wide"
                                    >
                                        Batal
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="btn-primary btn-sm w-full text-center justify-center font-bold tracking-wider"
                                >
                                    {saving ? 'Membuat...' : '+ Buat Akun Baru'}
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* 2. DAFTAR PENGGUNA TERDAFTAR */}
                <div className="bg-charcoal border border-iron rounded-2xl p-6 lg:col-span-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-iron/40 mb-5">
                        <h3 className="text-white font-body font-semibold text-xs tracking-widest uppercase">
                            Daftar Administrator ({filteredUsers.length})
                        </h3>
                        
                        {/* Live Search Input */}
                        <div className="relative w-full sm:w-64">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dim text-xs select-none">
                                🔍
                            </span>
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Cari nama atau email..."
                                className="form-input text-xs py-1.5 pl-8 pr-4"
                            />
                        </div>
                    </div>

                    {filteredUsers.length === 0 ? (
                        <div className="py-16 text-center">
                            <span className="text-4xl mb-3 block">👥</span>
                            <p className="text-silver text-xs font-body">Tidak ditemukan pengguna yang cocok dengan pencarian.</p>
                        </div>
                    ) : (
                        <div className="space-y-3.5">
                            {filteredUsers.map((user) => {
                                const isSelf = currentUser && currentUser.id === user.id;

                                return (
                                    <div
                                        key={user.id}
                                        className={`flex items-center justify-between bg-graphite/40 border rounded-xl p-4 transition-all duration-300 hover:border-gold-muted/40 ${
                                            isSelf ? 'border-gold/30 bg-gold/3' : 'border-iron'
                                        }`}
                                    >
                                        <div className="flex items-center gap-4 min-w-0 pr-4">
                                            {/* Initials Avatar Badge */}
                                            <div className="w-10 h-10 rounded-full bg-gradient-gold shrink-0 flex items-center justify-center text-obsidian text-xs font-bold font-display shadow-gold uppercase">
                                                {getInitials(user.name)}
                                            </div>

                                            {/* User Credentials */}
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h4 className="text-white font-medium text-sm font-body truncate max-w-[200px]">
                                                        {user.name}
                                                    </h4>
                                                    
                                                    {isSelf && (
                                                        <span className="text-[8px] bg-gold/15 text-gold border border-gold/30 font-bold uppercase font-body px-1.5 py-0.5 rounded-full select-none tracking-wider">
                                                            Anda
                                                        </span>
                                                    )}

                                                    <span className="text-[8px] bg-iron px-2 py-0.5 rounded text-silver uppercase font-mono tracking-wider">
                                                        Admin
                                                    </span>
                                                </div>
                                                <p className="text-silver text-xs font-body mt-0.5 truncate max-w-[250px]">
                                                    {user.email}
                                                </p>
                                                {user.created_at && (
                                                    <p className="text-[9px] text-dim font-body mt-1 select-none">
                                                        Dibuat: {new Date(user.created_at).toLocaleDateString('id-ID', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3.5 shrink-0">
                                            <button
                                                onClick={() => handleStartEdit(user)}
                                                className="text-gold hover:text-gold-light text-xs font-medium font-body transition-colors"
                                                title="Ubah info akun"
                                            >
                                                Ubah
                                            </button>
                                            
                                            <div className="h-4 w-px bg-iron/50" />
                                            
                                            <button
                                                onClick={() => handleDelete(user.id, user.name)}
                                                disabled={isSelf}
                                                className={`text-xs font-medium font-body transition-all ${
                                                    isSelf
                                                        ? 'text-silver/20 cursor-not-allowed opacity-30'
                                                        : 'text-red-400 hover:text-red-300'
                                                }`}
                                                title={isSelf ? 'Anda tidak dapat menghapus akun Anda sendiri' : 'Hapus akun'}
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes slide-in {
                    from { transform: translateY(-15px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .animate-slide-in {
                    animation: slide-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>
        </AdminLayout>
    );
}
