'use client';
import { useState, useEffect } from 'react';
import { Package, Plus, Pencil, Trash2, X } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, ImgUpload, inp, label } from '../components/ui';

const ICON_OPTIONS = [
  { value: 'Shield',    emoji: '🛡️' },
  { value: 'Truck',     emoji: '🚚' },
  { value: 'Wrench',    emoji: '🔧' },
  { value: 'RefreshCw', emoji: '🔄' },
  { value: 'Star',      emoji: '⭐' },
  { value: 'Check',     emoji: '✅' },
  { value: 'Package',   emoji: '📦' },
  { value: 'Gift',      emoji: '🎁' },
  { value: 'Award',     emoji: '🏆' },
  { value: 'Zap',       emoji: '⚡' },
  { value: 'Clock',     emoji: '⏰' },
  { value: 'Heart',     emoji: '❤️' },
];

interface Offer { icon: string; label: string; }
interface Product {
  _id: string; name: string; description: string;
  descriptionDetail: string; descriptionImage: string;
  price: number; originalPrice?: number; images: string[];
  category: string; subcategory?: string; badge?: string;
  featured: boolean; newArrival: boolean; featuredInNewArrivals?: boolean; inStock: boolean;
  offers: Offer[];
}

export default function ProductsPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);
  const [form, setForm]         = useState<Partial<Product> | null>(null);
  const [confirm, setConfirm]   = useState<string | null>(null);
  const [saving, setSaving]     = useState(false);
  const [categories, setCategories] = useState<{ _id: string; name: string; parentCategory?: string }[]>([]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/admin/products').then(r => r.json()).then(d => { setProducts(d.data || []); setLoading(false); });
  };
  useEffect(load, []);
  useEffect(() => {
    fetch('/api/admin/categories').then(r => r.json()).then(d => setCategories(d.data || [])).catch(() => setCategories([]));
  }, []);

  const blank: Partial<Product> = {
    name: '', description: '', descriptionDetail: '', descriptionImage: '',
     price: 0, images: [''], category: '', subcategory: '', badge: '',
    featured: false, newArrival: false, featuredInNewArrivals: false, inStock: true,
    offers: [],
  };

  const save = async () => {
    if (!form?.name || !form?.price || !form?.category) { showToast('Name, price & category required', 'error'); return; }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(isEdit ? `/api/admin/products/${form._id}` : '/api/admin/products', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (d.success) { showToast(isEdit ? 'Product updated!' : 'Product created!'); setForm(null); load(); }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); } else showToast('Error', 'error');
    setConfirm(null);
  };

  return (
    <AdminShell title="Products" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this product?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-t-primary">Products <span className="text-t-faint text-base">({products.length})</span></h2>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5"><Plus size={14} /> Add Product</button>
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Product' : 'New Product'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={label}>Name *</label>
                  <input value={form.name || ''} onChange={e => setForm(f => ({ ...f!, name: e.target.value }))} className={inp} placeholder="Product name" />
                </div>
                <div>
                  <label className={label}>Price (৳) *</label>
                  <input type="number" value={form.price || ''} onChange={e => setForm(f => ({ ...f!, price: +e.target.value }))} className={inp} />
                </div>
                <div>
                  <label className={label}>Original Price (৳)</label>
                  <input type="number" value={form.originalPrice || ''} onChange={e => setForm(f => ({ ...f!, originalPrice: +e.target.value || undefined }))} className={inp} />
                </div>
                 <div>
                  <label className={label}>Category *</label>
                   <select value={form.category || ''} onChange={e => setForm(f => ({ ...f!, category: e.target.value, subcategory: '' }))} className={inp}>
                     <option value="">Select category</option>
                     {form.category && !categories.some(c => c.name === form.category) && (
                       <option value={form.category}>{form.category} (current)</option>
                     )}
                     {categories.map(c => (
                       <option key={c._id} value={c.name}>
                         {c.parentCategory ? `${c.parentCategory} / ${c.name}` : c.name}
                       </option>
                     ))}
                   </select>
                 </div>
                 <div>
                   <label className={label}>Subcategory</label>
                   <select value={form.subcategory || ''} onChange={e => setForm(f => ({ ...f!, subcategory: e.target.value }))} className={inp}>
                     <option value="">No subcategory</option>
                     {form.subcategory && !categories.some(c => c.name === form.subcategory) && (
                       <option value={form.subcategory}>{form.subcategory} (current)</option>
                     )}
                     {categories.filter(c => c.parentCategory && (!form?.category || c.parentCategory === form.category)).map(c => (
                       <option key={c._id} value={c.name}>{c.name}</option>
                     ))}
                   </select>
                </div>
                <div>
                  <label className={label}>Badge</label>
                  <input value={form.badge || ''} onChange={e => setForm(f => ({ ...f!, badge: e.target.value }))} className={inp} placeholder="New / Bestseller" />
                </div>
                <div className="col-span-2">
                  <label className={label}>Short Description</label>
                  <textarea rows={2} value={form.description || ''} onChange={e => setForm(f => ({ ...f!, description: e.target.value }))} className={inp} placeholder="Brief product summary shown in listings" />
                </div>
                <div className="col-span-2">
                  <label className={label}>Detailed Description</label>
                  <textarea rows={5} value={form.descriptionDetail || ''} onChange={e => setForm(f => ({ ...f!, descriptionDetail: e.target.value }))} className={inp} placeholder="Full product details shown on product page below the main info..." />
                </div>
                <div className="col-span-2">
                  <ImgUpload
                    value={form.descriptionImage || ''}
                    onChange={url => setForm(f => ({ ...f!, descriptionImage: url }))}
                    label="Description Image (shown alongside detailed description)"
                  />
                </div>
                <div className="col-span-2">
                  <ImgUpload value={form.images?.[0] || ''} onChange={url => setForm(f => ({ ...f!, images: [url, ...(f!.images?.slice(1) || [])] }))} label="Product Image" />
                </div>
                <div className="col-span-2 flex flex-wrap gap-6">
                  {[{ key: 'featured', label: 'Featured' }, { key: 'newArrival', label: 'New Arrival' }, { key: 'featuredInNewArrivals', label: 'Featured in New Arrivals Menu' }, { key: 'inStock', label: 'In Stock' }].map(({ key, label: lbl }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <div onClick={() => setForm(f => ({ ...f!, [key]: !f![key as keyof Product] }))}
                        className={`w-10 h-5 rounded-full transition-colors ${form[key as keyof Product] ? 'bg-[#c9a96e]' : 'bg-t-card'} relative`}>
                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[key as keyof Product] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                      </div>
                      <span className="text-t-secondary text-xs">{lbl}</span>
                    </label>
                  ))}
                </div>

                {/* Offers / Features */}
                <div className="col-span-2 bg-t-card border border-t-border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className={label} style={{marginBottom: 0}}>Product Offers &amp; Features</label>
                      <p className="text-t-faint text-[11px] mt-0.5">যা খুশি লিখুন — icon বেছে নিন, তারপর text লিখুন।</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f!, offers: [...(f!.offers || []), { icon: 'Check', label: '' }] }))}
                      className="flex items-center gap-1 text-xs text-[#c9a96e] hover:text-[#b8944d] transition-colors flex-shrink-0"
                    >
                      <Plus size={12} /> Add
                    </button>
                  </div>

                  {(form.offers || []).length === 0 ? (
                    <p className="text-t-faint text-xs text-center py-3 border border-dashed border-t-border/60 rounded-xl">
                      কোনো offer নেই — &ldquo;Add&rdquo; চাপুন।
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {(form.offers || []).map((offer, i) => (
                        <div key={i} className="rounded-xl border border-t-border bg-t-surface p-3 space-y-2">
                          {/* Icon picker row */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {ICON_OPTIONS.map(o => (
                              <button
                                key={o.value}
                                type="button"
                                onClick={() => setForm(f => {
                                  const offers = [...(f!.offers || [])];
                                  offers[i] = { ...offers[i], icon: o.value };
                                  return { ...f!, offers };
                                })}
                                className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all border ${
                                  offer.icon === o.value
                                    ? 'bg-[#c9a96e]/15 border-[#c9a96e]/50 scale-110'
                                    : 'bg-t-bg border-t-border hover:border-[#c9a96e]/30 hover:bg-[#c9a96e]/5'
                                }`}
                                title={o.value}
                              >
                                {o.emoji}
                              </button>
                            ))}
                            <div className="flex-1" />
                            <button
                              type="button"
                              onClick={() => setForm(f => ({ ...f!, offers: (f!.offers || []).filter((_, j) => j !== i) }))}
                              className="p-1.5 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
                            >
                              <X size={13} />
                            </button>
                          </div>
                          {/* Free text label */}
                          <input
                            value={offer.label}
                            onChange={e => setForm(f => {
                              const offers = [...(f!.offers || [])];
                              offers[i] = { ...offers[i], label: e.target.value };
                              return { ...f!, offers };
                            })}
                            className={inp}
                            placeholder="যা খুশি লিখুন — যেমন: ৫ বছরের ওয়ারেন্টি, বিনামূল্যে ডেলিভারি..."
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setForm(null)} className="flex-1 py-2.5 border border-t-border text-t-secondary rounded-lg text-sm hover:bg-t-card transition-colors">Cancel</button>
                <button onClick={save} disabled={saving} className="flex-1 btn-gold py-2.5 text-sm rounded-lg">{saving ? 'Saving…' : form._id ? 'Update' : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 shimmer rounded-xl" />)}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-t-faint"><Package size={48} className="mx-auto mb-4 opacity-20" /><p>No products yet.</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-t-border text-t-muted text-xs uppercase tracking-wider">
                <th className="text-left py-3 pr-4 font-normal">Product</th>
                <th className="text-left py-3 pr-4 font-normal">Category</th>
                <th className="text-left py-3 pr-4 font-normal">Price</th>
                <th className="text-left py-3 pr-4 font-normal">Flags</th>
                <th className="text-right py-3 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-t-border">
              {products.map(p => (
                <tr key={p._id} className="group hover:bg-t-card transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-t-card flex-shrink-0">
                        {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="text-t-primary font-medium">{p.name}</p>
                        {p.badge && <span className="text-[10px] bg-[#c9a96e]/20 text-[#c9a96e] px-2 py-0.5 rounded-full">{p.badge}</span>}
                      </div>
                    </div>
                  </td>
                   <td className="py-4 pr-4 text-t-secondary">{p.category}{p.subcategory && <span className="block text-t-faint text-xs">{p.subcategory}</span>}</td>
                  <td className="py-4 pr-4">
                    <span className="text-[#c9a96e] font-medium">৳{(Number(p.price) || 0).toLocaleString()}</span>
                    {p.originalPrice && <span className="text-t-faint text-xs line-through ml-2">৳{p.originalPrice.toLocaleString()}</span>}
                  </td>
                  <td className="py-4 pr-4">
                    <div className="flex gap-1.5 flex-wrap">
                      {p.featured   && <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">Featured</span>}
                      {p.newArrival && <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">New</span>}
                      {!p.inStock   && <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Out</span>}
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setForm(p)} className="p-1.5 text-t-muted hover:text-[#c9a96e] transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => setConfirm(p._id)} className="p-1.5 text-t-muted hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
