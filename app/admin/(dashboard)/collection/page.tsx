'use client';
import { useState, useEffect } from 'react';
import { LayoutGrid, Plus, Pencil, Trash2, X, ToggleLeft, ToggleRight, GripVertical, Save } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, ImgUpload, inp, label } from '../components/ui';

interface CollectionItem {
  _id: string;
  img: string;
  label: string;
  cat: string;
  link: string;
  column: 1 | 2 | 3;
  order: number;
  active: boolean;
}

interface MarqueeItem {
  name: string;
  link: string;
}

interface MarqueeConfig {
  enabled: boolean;
  items: MarqueeItem[];
  speed: number;
}

export default function CollectionPage() {
  const [toast, setToast]     = useState<ToastState>(null);

  // Collection items
  const [items, setItems]     = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<CollectionItem> | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [saving, setSaving]   = useState(false);

  // Brand ticker
  const [marquee, setMarquee]         = useState<MarqueeConfig>({ enabled: true, items: [], speed: 30 });
  const [marqueeLoading, setMarqueeLoading] = useState(true);
  const [marqueeSaving, setMarqueeSaving]   = useState(false);
  const [newBrand, setNewBrand]             = useState('');
  const [newBrandLink, setNewBrandLink]     = useState('');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/admin/collection')
      .then(r => r.json())
      .then(d => { setItems(d.data || []); setLoading(false); });
  };

  useEffect(() => {
    load();
    fetch('/api/admin/marquee-config')
      .then(r => r.json())
      .then(d => { if (d.success) setMarquee(d.data); })
      .finally(() => setMarqueeLoading(false));
  }, []);

  const blank: Partial<CollectionItem> = { img: '', label: '', cat: '', link: '', column: 1, order: items.length, active: true };

  const save = async () => {
    if (!form?.img || !form?.label?.trim()) { showToast('Image and label are required', 'error'); return; }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(
        isEdit ? `/api/admin/collection/${form._id}` : '/api/admin/collection',
        { method: isEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }
      );
      const d = await res.json();
      if (d.success) { showToast(isEdit ? 'Updated!' : 'Created!'); setForm(null); load(); }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/collection/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); } else showToast('Error', 'error');
    setConfirm(null);
  };

  const byCol = (c: 1 | 2 | 3) => items.filter(i => i.column === c);

  // Marquee helpers
  const addBrand = () => {
    const v = newBrand.trim().toUpperCase();
    if (!v) return;
    setMarquee(m => ({ ...m, items: [...m.items, { name: v, link: newBrandLink.trim() }] }));
    setNewBrand('');
    setNewBrandLink('');
  };
  const removeBrand = (i: number) => setMarquee(m => ({ ...m, items: m.items.filter((_, idx) => idx !== i) }));
  const updateBrandName = (i: number, val: string) =>
    setMarquee(m => { const items = [...m.items]; items[i] = { ...items[i], name: val.toUpperCase() }; return { ...m, items }; });
  const updateBrandLink = (i: number, val: string) =>
    setMarquee(m => { const items = [...m.items]; items[i] = { ...items[i], link: val }; return { ...m, items }; });

  const saveMarquee = async () => {
    setMarqueeSaving(true);
    const res  = await fetch('/api/admin/marquee-config', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(marquee) });
    const data = await res.json();
    setMarqueeSaving(false);
    if (data.success) { setMarquee(data.data); showToast('Brand ticker saved'); }
    else showToast(data.message || 'Failed', 'error');
  };

  return (
    <AdminShell title="The Collection" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this item?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      {/* ── Collection Items ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-t-primary">
            The Collection <span className="text-t-faint text-base">({items.length} items)</span>
          </h2>
          <p className="text-t-muted text-xs mt-1">Manage the scrolling image grid — assign items to columns 1, 2, or 3.</p>
        </div>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5">
          <Plus size={14} /> Add Item
        </button>
      </div>

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-lg my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Item' : 'New Item'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <ImgUpload value={form.img || ''} onChange={url => setForm(f => ({ ...f!, img: url }))} label="Image *" />
              <div>
                <label className={label}>Label *</label>
                <input value={form.label || ''} onChange={e => setForm(f => ({ ...f!, label: e.target.value }))} className={inp} placeholder="Gold Faucet" />
              </div>
              <div>
                <label className={label}>Category</label>
                <input value={form.cat || ''} onChange={e => setForm(f => ({ ...f!, cat: e.target.value }))} className={inp} placeholder="Faucets" />
              </div>
              <div>
                <label className={label}>Click Link (optional)</label>
                <input value={form.link || ''} onChange={e => setForm(f => ({ ...f!, link: e.target.value }))} className={inp} placeholder="https://..." type="url" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Column (1 / 2 / 3)</label>
                  <select value={form.column ?? 1} onChange={e => setForm(f => ({ ...f!, column: +e.target.value as 1 | 2 | 3 }))} className={inp}>
                    <option value={1}>Column 1 (↑ up)</option>
                    <option value={2}>Column 2 (↓ down)</option>
                    <option value={3}>Column 3 (↑ up)</option>
                  </select>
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
                <span className="text-t-secondary text-xs">Visible on site</span>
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

      {/* Grid view by column */}
      {loading ? (
        <div className="grid grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-32 shimmer rounded-xl" />)}</div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-t-faint">
          <LayoutGrid size={48} className="mx-auto mb-4 opacity-20" />
          <p>No items yet. Add your first collection image.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {([1, 2, 3] as const).map(col => (
            <div key={col}>
              <p className="text-t-faint text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="w-4 h-px bg-t-border" /> Column {col} {col === 2 ? '(↓)' : '(↑)'}
                <span className="ml-auto text-[#c9a96e]">{byCol(col).length}</span>
              </p>
              <div className="space-y-3">
                {byCol(col).map(item => (
                  <div
                    key={item._id}
                    onClick={item.link ? () => { window.location.href = item.link; } : undefined}
                    className={`group relative rounded-xl overflow-hidden border border-t-border hover:border-[#c9a96e]/20 transition-all ${item.link ? 'cursor-pointer' : ''}`}
                  >
                    <img src={item.img} alt={item.label} className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=60'; }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-[#c9a96e] text-[10px] tracking-widest uppercase">{item.cat}</p>
                      <p className="text-white text-xs font-medium">{item.label}</p>
                      {item.link && <p className="text-white/40 text-[9px] truncate mt-0.5">{item.link}</p>}
                    </div>
                    {!item.active && (
                      <div className="absolute top-2 left-2 bg-black/60 text-t-faint text-[10px] px-2 py-0.5 rounded-full">Hidden</div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={e => { e.stopPropagation(); setForm(item); }} className="w-7 h-7 bg-black/60 rounded-lg flex items-center justify-center text-white hover:text-[#c9a96e] transition-colors"><Pencil size={12} /></button>
                      <button onClick={e => { e.stopPropagation(); setConfirm(item._id); }} className="w-7 h-7 bg-black/60 rounded-lg flex items-center justify-center text-white hover:text-red-400 transition-colors"><Trash2 size={12} /></button>
                    </div>
                  </div>
                ))}
                {byCol(col).length === 0 && (
                  <div className="h-32 border-2 border-dashed border-t-border rounded-xl flex items-center justify-center text-t-faint text-xs">Empty</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Brand Ticker ── */}
      <div className="mt-12 border-t border-t-border pt-10 space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-t-primary">Brand Ticker</h2>
          <p className="text-t-muted text-xs mt-1">The scrolling brand names strip that appears below the hero.</p>
        </div>

        {marqueeLoading ? (
          <div className="h-16 shimmer rounded-xl" />
        ) : (
          <>
            {/* Toggle + speed */}
            <div className="bg-t-card border border-t-border rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-t-primary text-sm font-medium">Visibility</p>
                  <p className="text-t-faint text-xs mt-0.5">Show or hide the scrolling ticker.</p>
                </div>
                <button
                  onClick={() => setMarquee(m => ({ ...m, enabled: !m.enabled }))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${marquee.enabled ? 'bg-[#c9a96e]/10 text-[#c9a96e] border-[#c9a96e]/30' : 'bg-t-surface text-t-muted border-t-border'}`}
                >
                  {marquee.enabled ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                  {marquee.enabled ? 'Visible' : 'Hidden'}
                </button>
              </div>

              <div>
                <label className="block text-xs text-t-faint mb-1.5 font-medium uppercase tracking-wide">
                  Scroll Speed — {marquee.speed}s&nbsp;<span className="normal-case text-t-faint/60">(lower = faster)</span>
                </label>
                <input type="range" min={10} max={80} step={5} value={marquee.speed}
                  onChange={e => setMarquee(m => ({ ...m, speed: Number(e.target.value) }))}
                  className="w-full accent-[#c9a96e]" />
                <div className="flex justify-between text-[10px] text-t-faint mt-1">
                  <span>Fast (10s)</span><span>Slow (80s)</span>
                </div>
              </div>
            </div>

            {/* Category Names list with per-item links */}
            <div className="bg-t-card border border-t-border rounded-2xl p-5 space-y-4">
              <div>
                <p className="text-t-primary text-sm font-medium">Category Names</p>
                <p className="text-t-faint text-xs mt-0.5">Each category can have its own click link. Leave blank to disable.</p>
              </div>

              {/* Add new row */}
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                <input
                  value={newBrand}
                  onChange={e => setNewBrand(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addBrand()}
                  placeholder="Category name"
                  className="bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 uppercase placeholder:normal-case placeholder:text-t-faint"
                />
                <input
                  value={newBrandLink}
                  onChange={e => setNewBrandLink(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addBrand()}
                  placeholder="https://... (optional)"
                  className="bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 placeholder:text-t-faint"
                />
                <button onClick={addBrand} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/30 text-sm font-medium hover:bg-[#c9a96e]/20 transition-all whitespace-nowrap">
                  <Plus size={14} /> Add
                </button>
              </div>

              {marquee.items.length === 0 && <p className="text-center text-t-faint text-sm py-4">No categories yet.</p>}

              <div className="space-y-2">
                {marquee.items.map((item, i) => (
                  <div key={i} className="grid grid-cols-[auto_1fr_1fr_auto] gap-2 items-center bg-t-surface border border-t-border rounded-xl px-3 py-2">
                    <GripVertical size={14} className="text-t-faint flex-shrink-0" />
                    <input value={item.name} onChange={e => updateBrandName(i, e.target.value)}
                      className="bg-transparent text-t-primary text-sm focus:outline-none uppercase min-w-0" placeholder="Category name" />
                    <input value={item.link} onChange={e => updateBrandLink(i, e.target.value)}
                      className="bg-transparent text-t-faint text-sm focus:outline-none min-w-0" placeholder="https://... (optional)" />
                    <button onClick={() => removeBrand(i)} className="p-1 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={saveMarquee} disabled={marqueeSaving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#c9a96e] text-white text-sm font-semibold hover:bg-[#b8934d] disabled:opacity-60 transition-all shadow-lg">
                <Save size={14} /> {marqueeSaving ? 'Saving…' : 'Save Ticker'}
              </button>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
