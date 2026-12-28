'use client';
import { useState, useEffect } from 'react';
import { Image as ImageIcon, Plus, Pencil, Trash2, X } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, ImgUpload, inp, label } from '../components/ui';

interface HeroSlide {
  _id: string; title: string; subtitle: string; description: string;
  image: string; ctaText: string; ctaLink: string;
  btn2Text: string; btn2Link: string;
  order: number; active: boolean;
}

export default function HeroPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [slides, setSlides]   = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<HeroSlide> | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [saving, setSaving]   = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => { setLoading(true); fetch('/api/admin/hero').then(r => r.json()).then(d => { setSlides(d.data || []); setLoading(false); }); };
  useEffect(load, []);

  const blank: Partial<HeroSlide> = {
    title: '', subtitle: '', description: '', image: '',
    ctaText: 'Explore Now', ctaLink: '#',
    btn2Text: 'New Arrival', btn2Link: '/products?new=true',
    order: slides.length, active: true,
  };

  const save = async () => {
    if (!form?.title || !form?.image) { showToast('Title and image are required', 'error'); return; }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(isEdit ? `/api/admin/hero/${form._id}` : '/api/admin/hero', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (d.success) { showToast(isEdit ? 'Updated!' : 'Created!'); setForm(null); load(); }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/hero/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); } else showToast('Error', 'error');
    setConfirm(null);
  };

  return (
    <AdminShell title="Hero Slides" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this slide?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-t-primary">Hero Slides <span className="text-t-faint text-base">({slides.length})</span></h2>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5"><Plus size={14} /> Add Slide</button>
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-lg my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Slide' : 'New Slide'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={label}>Title *</label>
                <input value={form.title || ''} onChange={e => setForm(f => ({ ...f!, title: e.target.value }))} className={inp} placeholder="Redefine Your" />
              </div>
              <div>
                <label className={label}>Subtitle (gold text)</label>
                <input value={form.subtitle || ''} onChange={e => setForm(f => ({ ...f!, subtitle: e.target.value }))} className={inp} placeholder="Bathroom Experience" />
              </div>
              <div>
                <label className={label}>Description</label>
                <textarea rows={2} value={form.description || ''} onChange={e => setForm(f => ({ ...f!, description: e.target.value }))} className={inp} />
              </div>
              <ImgUpload value={form.image || ''} onChange={url => setForm(f => ({ ...f!, image: url }))} label="Background Image *" />

              {/* Primary Button */}
              <div>
                <p className="text-t-secondary text-xs uppercase tracking-wider mb-2 font-semibold">Primary Button</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label}>Button Text</label>
                    <input value={form.ctaText || ''} onChange={e => setForm(f => ({ ...f!, ctaText: e.target.value }))} className={inp} placeholder="Explore Now" />
                  </div>
                  <div>
                    <label className={label}>Button Link</label>
                    <input value={form.ctaLink || ''} onChange={e => setForm(f => ({ ...f!, ctaLink: e.target.value }))} className={inp} placeholder="#categories" />
                  </div>
                </div>
              </div>

              {/* Second Button */}
              <div>
                <p className="text-t-secondary text-xs uppercase tracking-wider mb-2 font-semibold">Second Button</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label}>Button Text</label>
                    <input value={form.btn2Text || ''} onChange={e => setForm(f => ({ ...f!, btn2Text: e.target.value }))} className={inp} placeholder="New Arrival" />
                  </div>
                  <div>
                    <label className={label}>Button Link</label>
                    <input value={form.btn2Link || ''} onChange={e => setForm(f => ({ ...f!, btn2Link: e.target.value }))} className={inp} placeholder="/products?new=true" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Order</label>
                  <input type="number" value={form.order ?? 0} onChange={e => setForm(f => ({ ...f!, order: +e.target.value }))} className={inp} />
                </div>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setForm(f => ({ ...f!, active: !f!.active }))}
                  className={`w-10 h-5 rounded-full transition-colors ${form.active ? 'bg-[#c9a96e]' : 'bg-t-card'} relative`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-t-secondary text-xs">Active</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setForm(null)} className="flex-1 py-2.5 border border-t-border text-t-secondary rounded-lg text-sm hover:bg-t-card transition-colors">Cancel</button>
                <button onClick={save} disabled={saving} className="flex-1 btn-gold py-2.5 text-sm rounded-lg">{saving ? 'Saving…' : form._id ? 'Update' : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-40 shimmer rounded-xl" />)}</div>
      ) : slides.length === 0 ? (
        <div className="text-center py-20 text-t-faint"><ImageIcon size={48} className="mx-auto mb-4 opacity-20" /><p>No slides yet.</p></div>
      ) : (
        <div className="space-y-4">
          {slides.map((s, i) => (
            <div key={s._id} className="group flex gap-4 bg-t-card border border-t-border rounded-xl overflow-hidden hover:border-[#c9a96e]/20 transition-all">
              <div className="w-48 h-32 flex-shrink-0 overflow-hidden">
                <img src={s.image} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=60'; }} />
              </div>
              <div className="flex-1 p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[#c9a96e] text-xs font-mono">#{i + 1}</span>
                    {!s.active && <span className="text-[10px] text-t-faint bg-t-card px-2 py-0.5 rounded-full">Hidden</span>}
                  </div>
                  <h3 className="text-t-primary font-medium">{s.title} <span className="text-[#c9a96e]">{s.subtitle}</span></h3>
                  <p className="text-t-muted text-xs mt-1 line-clamp-1">{s.description}</p>
                  <div className="flex gap-3 mt-2">
                    <span className="text-xs text-t-faint bg-t-card px-3 py-1 rounded-full">{s.ctaText || '—'} → {s.ctaLink}</span>
                    <span className="text-xs text-t-faint bg-t-card px-3 py-1 rounded-full">{s.btn2Text || 'New Arrival'} → {s.btn2Link || '/products?new=true'}</span>
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                  <button onClick={() => setForm(s)} className="p-2 text-t-muted hover:text-[#c9a96e] transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => setConfirm(s._id)} className="p-2 text-t-muted hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
