'use client';
import { useState, useEffect } from 'react';
import { SlidersHorizontal, Plus, Pencil, Trash2, X } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, ImgUpload, inp, label } from '../components/ui';

interface LiveSlide {
  _id: string;
  label: string;
  title: string;
  subtitle: string;
  desc: string;
  img: string;
  cta: string;
  href: string;
  accent: string;
  order: number;
  active: boolean;
}

export default function LiveSliderPage() {
  const [toast, setToast]     = useState<ToastState>(null);
  const [slides, setSlides]   = useState<LiveSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<LiveSlide> | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [saving, setSaving]   = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/admin/live-slider')
      .then(r => r.json())
      .then(d => { setSlides(d.data || []); setLoading(false); });
  };
  useEffect(load, []);

  const blank: Partial<LiveSlide> = {
    label: 'New Collection', title: '', subtitle: '', desc: '',
    img: '', cta: 'Explore Now', href: '#categories', accent: '#c9a96e',
    order: slides.length, active: true,
  };

  const save = async () => {
    if (!form?.title?.trim() || !form?.img) {
      showToast('Title and image are required', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(
        isEdit ? `/api/admin/live-slider/${form._id}` : '/api/admin/live-slider',
        { method: isEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }
      );
      const d = await res.json();
      if (d.success) { showToast(isEdit ? 'Updated!' : 'Created!'); setForm(null); load(); }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/live-slider/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); } else showToast('Error', 'error');
    setConfirm(null);
  };

  return (
    <AdminShell title="The Collection Slider" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this slide?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-t-primary">
            Collection Slider <span className="text-t-faint text-base">({slides.length})</span>
          </h2>
          <p className="text-t-muted text-xs mt-1">The full-screen slider section between Categories and New Arrivals.</p>
        </div>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5">
          <Plus size={14} /> Add Slide
        </button>
      </div>

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-lg my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Slide' : 'New Slide'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <ImgUpload value={form.img || ''} onChange={url => setForm(f => ({ ...f!, img: url }))} label="Background Image *" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Badge Label</label>
                  <input value={form.label || ''} onChange={e => setForm(f => ({ ...f!, label: e.target.value }))} className={inp} placeholder="New Collection" />
                </div>
                <div>
                  <label className={label}>Accent Colour</label>
                  <div className="flex gap-2">
                    <input value={form.accent || '#c9a96e'} onChange={e => setForm(f => ({ ...f!, accent: e.target.value }))} className={`${inp} flex-1`} placeholder="#c9a96e" />
                    <input type="color" value={form.accent || '#c9a96e'} onChange={e => setForm(f => ({ ...f!, accent: e.target.value }))}
                      className="w-10 h-10 rounded-lg border border-t-border bg-t-card cursor-pointer p-1" />
                  </div>
                </div>
              </div>
              <div>
                <label className={label}>Title *</label>
                <input value={form.title || ''} onChange={e => setForm(f => ({ ...f!, title: e.target.value }))} className={inp} placeholder="Swiss Precision" />
              </div>
              <div>
                <label className={label}>Subtitle (gold text)</label>
                <input value={form.subtitle || ''} onChange={e => setForm(f => ({ ...f!, subtitle: e.target.value }))} className={inp} placeholder="Rain Shower Systems" />
              </div>
              <div>
                <label className={label}>Description</label>
                <textarea rows={2} value={form.desc || ''} onChange={e => setForm(f => ({ ...f!, desc: e.target.value }))} className={inp} placeholder="Short description for this slide…" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>CTA Button Text</label>
                  <input value={form.cta || ''} onChange={e => setForm(f => ({ ...f!, cta: e.target.value }))} className={inp} placeholder="Explore Now" />
                </div>
                <div>
                  <label className={label}>CTA Link</label>
                  <input value={form.href || ''} onChange={e => setForm(f => ({ ...f!, href: e.target.value }))} className={inp} placeholder="#categories" />
                </div>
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
                <button onClick={save} disabled={saving} className="flex-1 btn-gold py-2.5 text-sm rounded-lg">
                  {saving ? 'Saving…' : form._id ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-36 shimmer rounded-xl" />)}</div>
      ) : slides.length === 0 ? (
        <div className="text-center py-20 text-t-faint">
          <SlidersHorizontal size={48} className="mx-auto mb-4 opacity-20" />
          <p>No slides yet. Add your first slide.</p>
          <p className="text-xs mt-2">When empty, the section shows built-in demo slides.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {slides.map((s, i) => (
            <div key={s._id} className="group flex gap-4 bg-t-card border border-t-border rounded-xl overflow-hidden hover:border-[#c9a96e]/20 transition-all">
              <div className="w-48 h-32 flex-shrink-0 overflow-hidden relative">
                <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=60'; }} />
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
                <div className="absolute bottom-2 left-2">
                  <span className="text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-full" style={{ color: s.accent, borderColor: s.accent, border: '1px solid' }}>{s.label}</span>
                </div>
              </div>
              <div className="flex-1 p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[#c9a96e] text-xs font-mono">#{i + 1}</span>
                    {!s.active && <span className="text-[10px] text-t-faint bg-t-elevated px-2 py-0.5 rounded-full">Hidden</span>}
                  </div>
                  <h3 className="text-t-primary font-medium">{s.title} <span style={{ color: s.accent }}>{s.subtitle}</span></h3>
                  <p className="text-t-muted text-xs mt-1 line-clamp-1">{s.desc}</p>
                  <span className="text-xs text-t-faint mt-2 inline-block">{s.cta} → {s.href}</span>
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
