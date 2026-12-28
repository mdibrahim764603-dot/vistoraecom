'use client';
import { useState, useEffect } from 'react';
import { ImageIcon } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { ImgUpload } from '../components/ui';

const PAGES = [
  { key: 'products', label: 'Products Page Banner', description: '/products পেজের উপরের ব্যানার ছবি' },
];

export default function PageBannersPage() {
  const [toast, setToast]   = useState<ToastState>(null);
  const [images, setImages] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch('/api/admin/page-banners')
      .then(r => r.json())
      .then(d => {
        const map: Record<string, string> = {};
        (d.data || []).forEach((b: { page: string; image: string }) => { map[b.page] = b.image; });
        setImages(map);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const save = async (page: string) => {
    const image = images[page];
    if (!image) { showToast('আগে একটা ছবি upload করুন', 'error'); return; }
    setSaving(s => ({ ...s, [page]: true }));
    try {
      const res = await fetch('/api/admin/page-banners', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page, image }),
      });
      const d = await res.json();
      if (d.success) showToast('Banner saved!');
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(s => ({ ...s, [page]: false }));
  };

  return (
    <AdminShell title="Page Banners" toast={toast} setToast={setToast}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-t-primary">Page Banners</h2>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(1)].map((_, i) => <div key={i} className="h-48 shimmer rounded-xl" />)}</div>
      ) : (
        <div className="space-y-6">
          {PAGES.map(({ key, label, description }) => (
            <div key={key} className="bg-t-card border border-t-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-[#c9a96e]/10 flex items-center justify-center">
                  <ImageIcon size={15} className="text-[#c9a96e]" />
                </div>
                <div>
                  <p className="text-t-primary font-semibold text-sm">{label}</p>
                  <p className="text-t-faint text-xs">{description}</p>
                </div>
              </div>

              {/* Current preview */}
              {images[key] && (
                <div className="relative rounded-xl overflow-hidden h-40 border border-t-border">
                  <img src={images[key]} alt="Current banner" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <p className="text-white/60 text-xs tracking-widest uppercase">Current Banner</p>
                  </div>
                </div>
              )}

              <ImgUpload
                value={images[key] || ''}
                onChange={url => setImages(prev => ({ ...prev, [key]: url }))}
                label="New Banner Image"
              />

              <button
                onClick={() => save(key)}
                disabled={saving[key]}
                className="btn-gold px-6 py-2.5 text-sm rounded-lg"
              >
                {saving[key] ? 'Saving…' : 'Save Banner'}
              </button>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
