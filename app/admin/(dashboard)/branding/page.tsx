'use client';
import { useEffect, useState } from 'react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { ImgUpload, label } from '../components/ui';

interface Branding { logo: string; favicon: string; }
const EMPTY: Branding = { logo: '', favicon: '' };

export default function BrandingPage() {
  const [config, setConfig] = useState<Branding>(EMPTY);
  const [toast, setToast] = useState<ToastState>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch('/api/admin/branding').then(r => r.json()).then(d => { if (d.success) setConfig(d.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/branding', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
      const d = await res.json();
      setToast({ msg: d.success ? 'Branding saved!' : (d.message || 'Could not save'), type: d.success ? 'success' : 'error' });
    } catch { setToast({ msg: 'Network error', type: 'error' }); }
    setSaving(false);
  };
  return (
    <AdminShell title="Logo & Favicon" toast={toast} setToast={setToast}>
      {loading ? <div className="h-40 shimmer rounded-xl" /> : (
        <div className="max-w-2xl space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-t-primary">Site Branding</h2>
            <p className="text-t-muted text-sm mt-1">Uploaded branding will replace the default site assets after saving.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div><ImgUpload value={config.logo} onChange={logo => setConfig(c => ({ ...c, logo }))} label="Website Logo" /><p className="text-t-faint text-xs mt-2">Used in the public navbar and footer.</p></div>
            <div><ImgUpload value={config.favicon} onChange={favicon => setConfig(c => ({ ...c, favicon }))} label="Favicon" /><p className="text-t-faint text-xs mt-2">Used as the browser tab icon.</p></div>
          </div>
          <button onClick={save} disabled={saving} className="btn-gold px-8 py-3 rounded-xl text-sm">{saving ? 'Saving…' : 'Save Branding'}</button>
        </div>
      )}
    </AdminShell>
  );
}