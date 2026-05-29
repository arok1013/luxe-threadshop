import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export default function Login() {
    const { errors: pageErrors, flash } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-obsidian text-cream flex items-center justify-center p-4 relative overflow-hidden">
            <Head title="Admin Login — Luxe Thread" />

            {/* Decorative Gold Blurs */}
            <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

            <div className="max-w-md w-full z-10">
                {/* Brand Logo */}
                <div className="text-center mb-8">
                    <span className="font-display text-3xl font-semibold tracking-[0.2em] text-gradient-gold block">
                        LUXE THREAD
                    </span>
                    <span className="text-silver text-[10px] tracking-[0.4em] uppercase font-body mt-1.5 block">
                        Wear Your Story · Admin Panel
                    </span>
                </div>

                {/* Login Card */}
                <div className="bg-charcoal/40 backdrop-blur-md border border-iron rounded-2xl p-8 shadow-elevated">
                    <h2 className="text-white font-body font-semibold text-sm tracking-widest uppercase mb-6 text-center">Masuk Administrator</h2>

                    {/* Flash success */}
                    {flash?.success && (
                        <div className="mb-5 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center gap-3 text-green-400 text-xs font-body">
                            <span>✓</span>
                            <span>{flash.success}</span>
                        </div>
                    )}

                    {/* Auth error */}
                    {errors.email && (
                        <div className="mb-5 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400 text-xs font-body">
                            <span className="text-sm">✕</span>
                            <span>{errors.email}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="form-group">
                            <label className="form-label" htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="admin@luxethread.com"
                                className="form-input text-sm"
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="form-input text-sm"
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        <div className="flex items-center justify-between text-xs font-body">
                            <label className="flex items-center gap-2 text-silver hover:text-white cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="rounded bg-graphite border-iron text-gold focus:ring-offset-obsidian focus:ring-gold"
                                />
                                Ingat Saya
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="btn-primary btn-lg w-full mt-2 disabled:opacity-60 disabled:cursor-not-allowed justify-center"
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                                    </svg>
                                    Memvalidasi...
                                </span>
                            ) : (
                                'Masuk ke Dasbor'
                            )}
                        </button>
                    </form>

                    {/* Hint */}
                    <p className="text-center text-dim text-[10px] mt-6 font-body">
                        Gunakan akun admin yang terdaftar di sistem.
                    </p>
                </div>

                {/* Back to website button */}
                <div className="text-center mt-6">
                    <Link href="/" className="text-dim hover:text-silver text-xs tracking-widest uppercase font-body transition-colors">
                        ← Kembali ke Toko
                    </Link>
                </div>
            </div>
        </div>
    );
}
