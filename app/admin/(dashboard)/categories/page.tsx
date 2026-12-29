'use client';
import { useState, useEffect } from 'react';
import { Grid3X3, Plus, Pencil, Trash2, X, Star, EyeOff } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, ImgUpload, inp, label } from '../components/ui';

interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  menuImage?: string;
  description: string;
  order: number;
  active: boolean;
  parentCategory?: string;
  menuSection?: '' | 'bathware' | 'kitchenware' | 'tiles';
  showInMenu?: boolean;
  featuredInMenu?: boolean;
  showOnHomepage?: boolean;
}

const SECTION_TABS = [
  { key: 'all',         label: 'All' },
  { key: 'bathware',    label: 'Bathware' },
  { key: 'kitchenware', label: 'Kitchenware' },
  { key: 'tiles',       label: 'Tiles' },
  { key: 'none',        label: 'Unassigned' },
] as const;

export default function CategoriesPage() {
  const [toast, setToast]           = useState<ToastState>(null);
  const [cats, setCats]             = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [form, setForm]             = useState<Partial<Category> | null>(null);
  const [confirm, setConfirm]       = useState<string | null>(null);
  const [saving, setSaving]         = useState(false);
  const [sectionTab, setSectionTab] = useState<string>('all');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((d) => { setCats(d.data || []); setLoading(false); });
  };
  useEffect(load, []);

  const blank: Partial<Category> = {
    name: '',
    slug: '',
    image: '',
    menuImage: '',
    description: '',
    order: 0,
    active: true,
    parentCategory: '',
    menuSection: '',
    showInMenu: true,
    featuredInMenu: false,
    showOnHomepage: true,
  };

  const save = async () => {
    if (!form?.name || !form?.slug) {
      showToast('Name and slug are required', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(
        isEdit ? `/api/admin/categories/${form._id}` : '/api/admin/categories',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const d = await res.json();
      if (d.success) {
        showToast(isEdit ? 'Updated!' : 'Created!');
        setForm(null);
        load();
      } else {
        showToast(d.message || 'Error', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    }
    setSaving(false);
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); }
    else showToast('Error', 'error');
    setConfirm(null);
  };

  const filteredCats = cats.filter((c) => {
    if (sectionTab === 'all') return true;
    if (sectionTab === 'none') return !c.menuSection;
    return c.menuSection === sectionTab;
  });

  const parentCandidates = cats.filter((c) => {
    if (c._id === form?._id) return false;
    if (c.parentCategory) return false;
    if (form?.menuSection && c.menuSection && c.menuSection !== form.menuSection) return false;
    return true;
  });

  const ToggleRow = ({
    checked,
    onToggle,
    title,
    hint,
  }: {
    checked: boolean;
    onToggle: () => void;
    title: string;
    hint?: string;
  }) => (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-1">
      <div>
        <span className="text-t-secondary text-xs font-medium block">{title}</span>
        {hint && <span className="text-t-faint text-[11px] block">{hint}</span>}
      </div>
      <div
        onClick={onToggle}
        className={`w-10 h-5 rounded-full transition-colors shrink-0 ${checked ? 'bg-[#c9a96e]' : 'bg-t-card border border-t-border'} relative`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </div>
    </label>
  );

  return (
    <AdminShell title="Categories & Mega Menu" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this category?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-semibold text-t-primary">
          Categories &amp; Mega Menu <span className="text-t-faint text-base">({filteredCats.length})</span>
        </h2>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5">
          <Plus size={14} /> Add Category
        </button>
      </div>

      {/* Section filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SECTION_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSectionTab(t.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
              sectionTab === t.key
                ? 'bg-[#c9a96e] border-[#c9a96e] text-black font-semibold'
                : 'border-t-border text-t-secondary hover:border-[#c9a96e]/40 hover:text-t-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-lg my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Category' : 'New Category'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={label}>Name *</label>
                  <input
                    value={form.name || ''}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f!,
                        name: e.target.value,
                        slug: f!._id
                          ? f!.slug
                          : e.target.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                      }))
                    }
                    className={inp}
                    placeholder="Counter Top Basin"
                  />
                </div>
                <div>
                  <label className={label}>Slug *</label>
                  <input
                    value={form.slug || ''}
                    onChange={(e) => setForm((f) => ({ ...f!, slug: e.target.value }))}
                    className={inp}
                    placeholder="counter-top-basin"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={label}>Mega Menu Section</label>
                  <select
                    value={form.menuSection || ''}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f!,
                        menuSection: e.target.value as Category['menuSection'],
                      }))
                    }
                    className={inp}
                  >
                    <option value="">Not in Mega Menu</option>
                    <option value="bathware">Bathware</option>
                    <option value="kitchenware">Kitchenware</option>
                    <option value="tiles">Tiles</option>
                  </select>
                </div>
                <div>
                  <label className={label}>Parent Category</label>
                  <select
                    value={form.parentCategory || ''}
                    onChange={(e) => setForm((f) => ({ ...f!, parentCategory: e.target.value }))}
                    className={inp}
                  >
                    <option value="">Top-level column heading</option>
                    {parentCandidates.map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <p className="text-t-faint text-[11px] mt-1">Select a parent to make this a subcategory.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className={label}>Description</label>
                  <input
                    value={form.description || ''}
                    onChange={(e) => setForm((f) => ({ ...f!, description: e.target.value }))}
                    className={inp}
                  />
                </div>
                <div>
                  <label className={label}>Display Order</label>
                  <input
                    type="number"
                    value={form.order ?? 0}
                    onChange={(e) => setForm((f) => ({ ...f!, order: +e.target.value }))}
                    className={inp}
                  />
                </div>
              </div>

              <ImgUpload
                value={form.image || ''}
                onChange={(url) => setForm((f) => ({ ...f!, image: url }))}
                label="Category Image"
              />

              <ImgUpload
                value={form.menuImage || ''}
                onChange={(url) => setForm((f) => ({ ...f!, menuImage: url }))}
                label="Featured Mega Menu Image (Optional — falls back to Category Image)"
              />

              <div className="border-t border-t-border pt-3 space-y-2">
                <ToggleRow
                  checked={form.active !== false}
                  onToggle={() => setForm((f) => ({ ...f!, active: !(f!.active !== false) }))}
                  title="Active"
                  hint="Enable this category across the storefront"
                />
                <ToggleRow
                  checked={form.showInMenu !== false}
                  onToggle={() => setForm((f) => ({ ...f!, showInMenu: !(f!.showInMenu !== false) }))}
                  title="Show in Mega Menu"
                  hint="Display inside the navbar mega dropdown"
                />
                <ToggleRow
                  checked={Boolean(form.featuredInMenu)}
                  onToggle={() => setForm((f) => ({ ...f!, featuredInMenu: !f!.featuredInMenu }))}
                  title="Featured in Mega Menu"
                  hint="Showcase in the left-side featured images column (up to 2 per section)"
                />
                <ToggleRow
                  checked={form.showOnHomepage !== false}
                  onToggle={() => setForm((f) => ({ ...f!, showOnHomepage: !(f!.showOnHomepage !== false) }))}
                  title="Show on Homepage"
                  hint="Display in the homepage 'Explore by Category' grid"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setForm(null)} className="flex-1 py-2.5 border border-t-border text-t-secondary rounded-lg text-sm hover:bg-t-card transition-colors">
                  Cancel
                </button>
                <button onClick={save} disabled={saving} className="flex-1 btn-gold py-2.5 text-sm rounded-lg">
                  {saving ? 'Saving…' : form._id ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-44 shimmer rounded-xl" />)}
        </div>
      ) : filteredCats.length === 0 ? (
        <div className="text-center py-20 text-t-faint">
          <Grid3X3 size={48} className="mx-auto mb-4 opacity-20" />
          <p>No categories in this section yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCats.map((c) => (
            <div
              key={c._id}
              className="group relative bg-t-card border border-t-border rounded-xl overflow-hidden hover:border-[#c9a96e]/30 transition-all duration-300"
            >
              <div className="relative h-36 overflow-hidden">
                {c.menuImage || c.image ? (
                  <img
                    src={c.menuImage || c.image}
                    alt={c.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-t-card flex items-center justify-center text-t-faint">
                    <Grid3X3 size={32} />
                  </div>
                )}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                  {c.menuSection && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-black/80 text-[#c9a96e] border border-[#c9a96e]/30 px-2 py-0.5 rounded-full">
                      {c.menuSection}
                    </span>
                  )}
                  {c.featuredInMenu && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#c9a96e] text-black px-2 py-0.5 rounded-full">
                      <Star size={10} /> Featured
                    </span>
                  )}
                  {c.showInMenu === false && (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-black/80 text-white/70 px-2 py-0.5 rounded-full">
                      <EyeOff size={10} /> Hidden in Menu
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-t-primary font-medium text-sm truncate">
                      {c.parentCategory && <span className="text-t-faint mr-1">{c.parentCategory} /</span>}
                      {c.name}
                    </h3>
                    {!c.active && (
                      <span className="text-[10px] text-t-faint bg-t-elevated px-2 py-0.5 rounded-full shrink-0">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-t-faint text-xs mt-0.5 truncate">
                    #{c.order} · {c.description || c.slug}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => setForm({
                      ...c,
                      showInMenu: c.showInMenu !== false,
                      featuredInMenu: Boolean(c.featuredInMenu),
                      showOnHomepage: c.showOnHomepage !== false,
                    })}
                    className="p-1.5 text-t-muted hover:text-[#c9a96e] transition-colors"
                    title="Edit category"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => setConfirm(c._id)}
                    className="p-1.5 text-t-muted hover:text-red-400 transition-colors"
                    title="Delete category"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
