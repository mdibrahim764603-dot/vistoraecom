'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, User, AlertCircle } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        router.push('/admin');
        router.refresh();
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-t-bg flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#c9a96e08_0%,_transparent_70%)]" />

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center mb-4">
            <img src="/VISTORA.jpg" alt="VISTORA" className="h-14 w-auto object-contain rounded-lg shadow-lg shadow-[#c9a96e]/20" />
          </div>
          <h1 className="text-t-primary font-bold text-xl tracking-wider">VISTORA SANITARYWARE</h1>
          <p className="text-t-faint text-sm mt-1">Admin Panel</p>
        </div>

        <div className="bg-t-elevated border border-t-border rounded-2xl p-8 shadow-2xl">
          <h2 className="text-t-primary font-semibold text-lg mb-6">Sign in to continue</h2>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-5">
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-t-muted text-xs uppercase tracking-wider mb-1.5 block">
                Username
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-t-faint" />
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  required
                  placeholder="admin"
                  className="w-full bg-t-card border border-t-border text-t-primary text-sm pl-10 pr-4 py-3 rounded-xl outline-none focus:border-[#c9a96e]/60 transition-colors placeholder-t-muted"
                />
              </div>
            </div>

            <div>
              <label className="text-t-muted text-xs uppercase tracking-wider mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-t-faint" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  placeholder="••••••••"
                  className="w-full bg-t-card border border-t-border text-t-primary text-sm pl-10 pr-11 py-3 rounded-xl outline-none focus:border-[#c9a96e]/60 transition-colors placeholder-t-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-t-faint hover:text-t-secondary transition-colors"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gold py-3 rounded-xl text-sm font-semibold mt-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-t-faint text-xs mt-6">
          VISTORA SANITARYWARE Admin Panel · Restricted Access
        </p>
      </div>
    </div>
  );
}
