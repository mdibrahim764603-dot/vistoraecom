'use client';
import { useState, useEffect } from 'react';
import { Grid3X3, Plus, Pencil, Trash2, X } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, ImgUpload, inp, label } from '../components/ui';

interface Category {
  _id: string; name: string; slug: string; image: string;
  description: string; order: number; active: boolean; parentCategory?: string;
}

export default function CategoriesPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [cats, setCats]       = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<Category> | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [saving, setSaving]   = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => { setLoading(true); fetch('/api/admin/categories').then(r => r.json()).then(d => { setCats(d.data || []); setLoading(false); }); };
  useEffect(load, []);

  const blank: Partial<Category> = { name: '', slug: '', image: '', description: '', order: 0, active: true, parentCategory: '' };

  const save = async () => {
    if (!form?.name || !form?.slug) { showToast('Name and slug are required', 'error'); return; }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(isEdit ? `/api/admin/categories/${form._id}` : '/api/admin/categories', {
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
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); } else showToast('Error', 'error');
    setConfirm(null);
  };

  return (
    <AdminShell title="Categories" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this category?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-t-primary">Categories <span className="text-t-faint text-base">({cats.length})</span></h2>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5"><Plus size={14} /> Add Category</button>
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-md my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Category' : 'New Category'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={label}>Name *</label>
                <input value={form.name || ''} onChange={e => setForm(f => ({ ...f!, name: e.target.value, slug: f!._id ? f!.slug : e.target.value.toLowerCase().replace(/\s+/g, '-') }))} className={inp} placeholder="Bathware" />
              </div>
              <div>
                <label className={label}>Slug *</label>
                <input value={form.slug || ''} onChange={e => setForm(f => ({ ...f!, slug: e.target.value }))} className={inp} placeholder="bathware" />
              </div>
              <div>
                <label className={label}>Parent Category</label>
                <select value={form.parentCategory || ''} onChange={e => setForm(f => ({ ...f!, parentCategory: e.target.value }))} className={inp}>
                  <option value="">Top-level category</option>
                  {cats.filter(c => c._id !== form._id && !c.parentCategory).map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                </select>
                <p className="text-t-faint text-[11px] mt-1">Choose a parent to make this a subcategory.</p>
              </div>
              <div>
                <label className={label}>Description</label>
                <input value={form.description || ''} onChange={e => setForm(f => ({ ...f!, description: e.target.value }))} className={inp} />
              </div>
              <div>
                <label className={label}>Order</label>
                <input type="number" value={form.order ?? 0} onChange={e => setForm(f => ({ ...f!, order: +e.target.value }))} className={inp} />
              </div>
              <ImgUpload value={form.image || ''} onChange={url => setForm(f => ({ ...f!, image: url }))} label="Category Image" />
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-40 shimmer rounded-xl" />)}
        </div>
      ) : cats.length === 0 ? (
        <div className="text-center py-20 text-t-faint"><Grid3X3 size={48} className="mx-auto mb-4 opacity-20" /><p>No categories yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cats.map(c => (
            <div key={c._id} className="group relative bg-t-card border border-t-border rounded-xl overflow-hidden hover:border-[#c9a96e]/20 transition-all duration-300">
              <div className="h-36 overflow-hidden">
                {c.image
                  ? <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  : <div className="w-full h-full bg-t-card flex items-center justify-center text-t-faint"><Grid3X3 size={32} /></div>}
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                   <h3 className="text-t-primary font-medium text-sm">{c.parentCategory && <span className="text-t-faint mr-1">{c.parentCategory} /</span>}{c.name}</h3>
                    {!c.active && <span className="text-[10px] text-t-faint bg-t-card px-2 py-0.5 rounded-full">Hidden</span>}
                  </div>
                  <p className="text-t-faint text-xs mt-0.5">{c.description || c.slug}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setForm(c)} className="p-1.5 text-t-muted hover:text-[#c9a96e] transition-colors"><Pencil size={13} /></button>
                  <button onClick={() => setConfirm(c._id)} className="p-1.5 text-t-muted hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
