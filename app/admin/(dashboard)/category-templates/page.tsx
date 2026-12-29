'use client';

import { useState, useEffect } from 'react';
import { SlidersHorizontal, Plus, Pencil, Trash2, X, ArrowUp, ArrowDown } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, inp, label } from '../components/ui';
import { DEFAULT_GALLERY_GUIDELINES, type CategoryTemplateData } from '@/lib/product-system';
import type { ITemplateField, SpecFieldType } from '@/lib/models/CategoryTemplate';

export default function CategoryTemplatesPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [templates, setTemplates] = useState<CategoryTemplateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CategoryTemplateData | null>(null);
  const [keywordsText, setKeywordsText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/admin/category-templates')
      .then((r) => r.json())
      .then((d) => {
        setTemplates(d.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    setForm({
      categoryKey: '',
      categoryLabel: '',
      matchKeywords: [],
      galleryGuidelines: DEFAULT_GALLERY_GUIDELINES.map((g) => ({ ...g })),
      fields: [],
      active: true,
    });
    setKeywordsText('');
  };

  const openEdit = (t: CategoryTemplateData) => {
    setForm({
      ...t,
      galleryGuidelines:
        t.galleryGuidelines?.length === 4
          ? t.galleryGuidelines.map((g) => ({ ...g }))
          : DEFAULT_GALLERY_GUIDELINES.map((g) => ({ ...g })),
      fields: (t.fields || []).map((f) => ({ ...f })),
    });
    setKeywordsText((t.matchKeywords || []).join(', '));
  };

  const save = async () => {
    if (!form?.categoryLabel?.trim()) {
      showToast('Template label is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        categoryKey:
          form.categoryKey?.trim() ||
          form.categoryLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        matchKeywords: keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
        fields: form.fields.map((f, idx) => ({ ...f, order: idx })),
      };
      const isEdit = Boolean(form._id);
      const res = await fetch(
        isEdit ? `/api/admin/category-templates/${form._id}` : '/api/admin/category-templates',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const d = await res.json();
      if (d.success) {
        showToast(isEdit ? 'Template updated!' : 'Template created!');
        setForm(null);
        load();
      } else {
        showToast(d.message || 'Save failed', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/category-templates/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); }
    else showToast('Delete failed', 'error');
    setConfirmDelete(null);
  };

  const updateField = (idx: number, patch: Partial<ITemplateField>) => {
    if (!form) return;
    const next = [...form.fields];
    next[idx] = { ...next[idx], ...patch };
    setForm({ ...form, fields: next });
  };

  return (
    <AdminShell title="Category Specification Templates" toast={toast} setToast={setToast}>
      {confirmDelete && (
        <Confirm msg="Delete this category template?" onYes={() => del(confirmDelete)} onNo={() => setConfirmDelete(null)} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-t-primary">
            Category Templates <span className="text-t-faint text-base">({templates.length})</span>
          </h2>
          <p className="text-t-faint text-xs mt-0.5">
            Define specification fields and gallery upload guidelines per category without writing code.
          </p>
        </div>
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 btn-gold text-xs px-5 py-2.5 rounded-lg">
          <Plus size={14} /> Add Template
        </button>
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-3xl my-8 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-t-primary font-semibold">
                {form._id ? `Edit Template — ${form.categoryLabel}` : 'New Category Template'}
              </h3>
              <button type="button" onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={label}>Template Label *</label>
                <input
                  value={form.categoryLabel}
                  onChange={(e) => setForm({ ...form, categoryLabel: e.target.value })}
                  className={inp}
                  placeholder="e.g. Commode / Water Closet"
                />
              </div>
              <div>
                <label className={label}>Match Keywords (comma-separated)</label>
                <input
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  className={inp}
                  placeholder="commode, wc, toilet, squatting"
                />
              </div>
            </div>

            {/* Specification Fields */}
            <div className="border-t border-t-border pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className={label} style={{ marginBottom: 0 }}>Specification Fields ({form.fields.length})</label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      fields: [
                        ...form.fields,
                        { id: `f_${Date.now()}`, name: '', type: 'text', unit: '', options: [], order: form.fields.length, required: false },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline"
                >
                  <Plus size={12} /> Add Field
                </button>
              </div>

              {form.fields.map((f, idx) => (
                <div key={f.id} className="bg-t-card border border-t-border rounded-xl p-3 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      value={f.name}
                      onChange={(e) => updateField(idx, { name: e.target.value })}
                      placeholder="Field Name"
                      className={`${inp} sm:col-span-4`}
                    />
                    <select
                      value={f.type}
                      onChange={(e) => updateField(idx, { type: e.target.value as SpecFieldType })}
                      className={`${inp} sm:col-span-3`}
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="dropdown">Dropdown</option>
                      <option value="multiselect">Multi-select</option>
                      <option value="boolean">Yes / No</option>
                    </select>
                    <input
                      value={f.unit || ''}
                      onChange={(e) => updateField(idx, { unit: e.target.value })}
                      placeholder="Unit (mm)"
                      className={`${inp} sm:col-span-2`}
                    />
                    <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
                      <label className="text-[11px] text-t-muted inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={f.required}
                          onChange={(e) => updateField(idx, { required: e.target.checked })}
                          className="accent-[#c9a96e]"
                        />
                        Req
                      </label>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...form.fields];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setForm({ ...form, fields: next });
                        }}
                        className="p-1 text-t-faint hover:text-t-primary disabled:opacity-25"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === form.fields.length - 1}
                        onClick={() => {
                          const next = [...form.fields];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          setForm({ ...form, fields: next });
                        }}
                        className="p-1 text-t-faint hover:text-t-primary disabled:opacity-25"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, fields: form.fields.filter((_, j) => j !== idx) })}
                        className="p-1 text-t-faint hover:text-red-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  {(f.type === 'dropdown' || f.type === 'multiselect') && (
                    <input
                      value={(f.options || []).join(', ')}
                      onChange={(e) =>
                        updateField(idx, {
                          options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      placeholder="Options (comma-separated, e.g. S-Trap, P-Trap, Universal)"
                      className={inp}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Gallery Guidelines */}
            <div className="border-t border-t-border pt-4 space-y-2.5">
              <label className={label}>Gallery Slot Guidelines (Images 01–04)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {form.galleryGuidelines.map((g, idx) => (
                  <div key={g.slot} className="bg-t-card border border-t-border rounded-xl p-3 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#c9a96e]">
                      Image 0{g.slot}
                    </span>
                    <input
                      value={g.title}
                      onChange={(e) => {
                        const next = [...form.galleryGuidelines];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, galleryGuidelines: next });
                      }}
                      className={inp}
                      placeholder="Slot title"
                    />
                    <input
                      value={g.hint}
                      onChange={(e) => {
                        const next = [...form.galleryGuidelines];
                        next[idx] = { ...next[idx], hint: e.target.value };
                        setForm({ ...form, galleryGuidelines: next });
                      }}
                      className={inp}
                      placeholder="Upload guidance hint"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setForm(null)} className="flex-1 py-2.5 border border-t-border text-t-secondary rounded-lg text-sm hover:bg-t-card">
                Cancel
              </button>
              <button type="button" onClick={save} disabled={saving} className="flex-1 btn-gold py-2.5 text-sm rounded-lg">
                {saving ? 'Saving…' : form._id ? 'Update Template' : 'Create Template'}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-36 shimmer rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t) => (
            <div key={t._id || t.categoryKey} className="bg-t-card border border-t-border rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#c9a96e]/30 transition-colors">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal size={15} className="text-[#c9a96e]" />
                    <h3 className="text-t-primary font-semibold text-sm">{t.categoryLabel}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => openEdit(t)} className="p-1.5 text-t-muted hover:text-[#c9a96e]">
                      <Pencil size={13} />
                    </button>
                    {t._id && (
                      <button type="button" onClick={() => setConfirmDelete(t._id!)} className="p-1.5 text-t-muted hover:text-red-400">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-t-faint mb-3">
                  Keywords: {(t.matchKeywords || []).join(', ') || '—'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(t.fields || []).slice(0, 6).map((f) => (
                    <span key={f.id} className="text-[10px] px-2 py-0.5 rounded bg-t-surface border border-t-border text-t-secondary">
                      {f.name}
                    </span>
                  ))}
                  {(t.fields || []).length > 6 && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#c9a96e]/10 text-[#c9a96e]">
                      +{(t.fields || []).length - 6} more
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-t-muted border-t border-t-border pt-2.5">
                {t.fields?.length || 0} spec fields · 4 gallery slot guidelines
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
