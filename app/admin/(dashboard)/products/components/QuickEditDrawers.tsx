'use client';

import { useState, useMemo } from 'react';
import { X, Save, Plus, Trash2, Sparkles, Image as ImageIcon, FileText } from 'lucide-react';
import { inp, label } from '../../components/ui';
import GalleryUploadSection from './GalleryUploadSection';
import ShowcaseEditorSection from './ShowcaseEditorSection';
import type {
  IGalleryImage,
  IKeyFeature,
  IProductSeo,
  IProductShowcase,
  IProductSpecification,
} from '@/lib/models/Product';
import {
  getNormalizedGallerySlots,
  normalizeProductShowcase,
  resolveCategoryTemplate,
  syncLegacyImagesFromGallery,
  type CategoryTemplateData,
  type ProductRecord,
} from '@/lib/product-system';

/* ── Quick Media Update Drawer (All 8 Image Slots + Showcase Content Editors) ── */
export function QuickMediaDrawer({
  product,
  templates,
  onClose,
  onSaved,
  onToast,
}: {
  product: ProductRecord;
  templates: CategoryTemplateData[];
  onClose: () => void;
  onSaved: (updated: ProductRecord) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [gallery, setGallery] = useState<IGalleryImage[]>(() => getNormalizedGallerySlots(product));
  const [showcase, setShowcase] = useState<Required<IProductShowcase>>(() =>
    normalizeProductShowcase(product.showcase)
  );
  const [saving, setSaving] = useState(false);

  const template = useMemo(
    () => resolveCategoryTemplate(product.category, product.subcategory, templates),
    [product.category, product.subcategory, templates]
  );

  const galleryCount = gallery.filter((g) => Boolean(g.url?.trim())).length;
  const showcaseCount = [showcase.image05, showcase.image06, showcase.image07, showcase.image08].filter(
    (s) => Boolean(s.image?.trim())
  ).length;

  const saveMedia = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/products/${product._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          galleryImages: gallery,
          images: syncLegacyImagesFromGallery(gallery),
          showcase,
        }),
      });
      const d = await res.json();
      if (d.success) {
        onSaved(d.data);
      } else {
        onToast(d.message || 'Failed to save media', 'error');
      }
    } catch {
      onToast('Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-4xl bg-t-bg border-l border-t-border h-full flex flex-col">
        <div className="px-6 py-4 bg-[#0c0c0b] border-b border-t-border flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ImageIcon size={16} className="text-[#c9a96e]" />
              <h3 className="text-t-primary font-semibold text-base truncate">
                Quick Media Update — {product.name}
              </h3>
            </div>
            <p className="text-t-faint text-xs mt-0.5">
              {product.modelCode ? `Model: ${product.modelCode} · ` : ''}
              {product.category} · Total {galleryCount + showcaseCount}/8 Images
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-t-muted hover:text-t-primary">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <GalleryUploadSection
            slots={gallery}
            guidelines={template.galleryGuidelines}
            productName={product.name}
            onChange={setGallery}
            compact
          />
          <div className="border-t border-t-border pt-6">
            <ShowcaseEditorSection showcase={showcase} onChange={setShowcase} />
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0c0c0b] border-t border-t-border flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-t-faint">Preserves all product details, pricing, and SEO untouched.</span>
          <div className="flex gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-t-border text-t-secondary text-xs">
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={saveMedia}
              className="inline-flex items-center gap-1.5 btn-gold px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
            >
              <Save size={13} /> {saving ? 'Saving…' : 'Save Media Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Quick Information Update Drawer (Short Desc, Key Features, Specs, SEO) ── */
export function QuickInfoDrawer({
  product,
  templates,
  onClose,
  onSaved,
  onToast,
}: {
  product: ProductRecord;
  templates: CategoryTemplateData[];
  onClose: () => void;
  onSaved: (updated: ProductRecord) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [description, setDescription] = useState(product.description || '');
  const [keyFeatures, setKeyFeatures] = useState<IKeyFeature[]>(product.keyFeatures || []);
  const [specifications, setSpecifications] = useState<IProductSpecification[]>(
    product.specifications || []
  );
  const [seo, setSeo] = useState<IProductSeo>({
    title: product.seo?.title || '',
    metaDescription: product.seo?.metaDescription || '',
    focusKeyword: product.seo?.focusKeyword || '',
    slug: product.seo?.slug || product.slug || '',
    canonicalUrl: product.seo?.canonicalUrl || '',
    ogTitle: product.seo?.ogTitle || '',
    ogDescription: product.seo?.ogDescription || '',
    ogImage: product.seo?.ogImage || '',
  });
  const [saving, setSaving] = useState(false);

  const template = useMemo(
    () => resolveCategoryTemplate(product.category, product.subcategory, templates),
    [product.category, product.subcategory, templates]
  );

  const loadTemplateSpecs = () => {
    const existing = new Set(specifications.map((s) => s.name.trim().toLowerCase()));
    const added = template.fields
      .filter((f) => !existing.has(f.name.trim().toLowerCase()))
      .map((f, idx) => ({
        id: `sp_${f.id}_${Date.now()}_${idx}`,
        name: f.name,
        value: '',
        unit: f.unit || '',
        order: specifications.length + idx,
        visible: true,
      }));
    if (added.length) setSpecifications([...specifications, ...added]);
  };

  const saveInfo = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/products/${product._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          keyFeatures: keyFeatures.map((f, i) => ({ ...f, order: i })),
          specifications: specifications.map((s, i) => ({ ...s, order: i })),
          seo,
        }),
      });
      const d = await res.json();
      if (d.success) {
        onSaved(d.data);
      } else {
        onToast(d.message || 'Failed to update information', 'error');
      }
    } catch {
      onToast('Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-2xl bg-t-bg border-l border-t-border h-full flex flex-col">
        <div className="px-6 py-4 bg-[#0c0c0b] border-b border-t-border flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-[#c9a96e]" />
              <h3 className="text-t-primary font-semibold text-base truncate">
                Quick Info Update — {product.name}
              </h3>
            </div>
            <p className="text-t-faint text-xs mt-0.5">
              {product.category} · Template: {template.categoryLabel}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-t-muted hover:text-t-primary">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Short Description */}
          <div>
            <label className={label}>Short Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inp} />
          </div>

          {/* Key Features */}
          <div className="space-y-2.5 border-t border-t-border pt-5">
            <div className="flex items-center justify-between">
              <label className={label} style={{ marginBottom: 0 }}>Key Features</label>
              <button
                type="button"
                onClick={() =>
                  setKeyFeatures([
                    ...keyFeatures,
                    { id: `kf_${Date.now()}`, title: '', description: '', icon: 'Check', order: keyFeatures.length, enabled: true },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline"
              >
                <Plus size={12} /> Add Feature
              </button>
            </div>
            {keyFeatures.map((f, idx) => (
              <div key={f.id} className="flex gap-2 items-center">
                <input
                  value={f.title}
                  onChange={(e) => {
                    const next = [...keyFeatures];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setKeyFeatures(next);
                  }}
                  placeholder="Feature title"
                  className={inp}
                />
                <input
                  value={f.description || ''}
                  onChange={(e) => {
                    const next = [...keyFeatures];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setKeyFeatures(next);
                  }}
                  placeholder="Short description"
                  className={inp}
                />
                <button
                  type="button"
                  onClick={() => setKeyFeatures(keyFeatures.filter((_, j) => j !== idx))}
                  className="p-2 text-t-faint hover:text-red-400 shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* Technical Specifications */}
          <div className="space-y-2.5 border-t border-t-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className={label} style={{ marginBottom: 0 }}>Technical Specifications</label>
              <div className="flex gap-3">
                <button type="button" onClick={loadTemplateSpecs} className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline">
                  <Sparkles size={12} /> Load {template.categoryLabel} Fields
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSpecifications([
                      ...specifications,
                      { id: `sp_${Date.now()}`, name: '', value: '', unit: '', order: specifications.length, visible: true },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline"
                >
                  <Plus size={12} /> Custom Spec
                </button>
              </div>
            </div>
            {specifications.map((s, idx) => (
              <div key={s.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  value={s.name}
                  onChange={(e) => {
                    const next = [...specifications];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setSpecifications(next);
                  }}
                  placeholder="Name"
                  className={`${inp} col-span-5`}
                />
                <input
                  value={s.value}
                  onChange={(e) => {
                    const next = [...specifications];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setSpecifications(next);
                  }}
                  placeholder="Value"
                  className={`${inp} col-span-4`}
                />
                <input
                  value={s.unit || ''}
                  onChange={(e) => {
                    const next = [...specifications];
                    next[idx] = { ...next[idx], unit: e.target.value };
                    setSpecifications(next);
                  }}
                  placeholder="Unit"
                  className={`${inp} col-span-2`}
                />
                <button
                  type="button"
                  onClick={() => setSpecifications(specifications.filter((_, j) => j !== idx))}
                  className="col-span-1 p-1.5 text-t-faint hover:text-red-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* SEO */}
          <div className="space-y-3 border-t border-t-border pt-5">
            <label className={label} style={{ marginBottom: 0 }}>SEO Information</label>
            <input
              value={seo.title || ''}
              onChange={(e) => setSeo({ ...seo, title: e.target.value })}
              placeholder="SEO Title"
              className={inp}
            />
            <textarea
              rows={2}
              value={seo.metaDescription || ''}
              onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
              placeholder="Meta Description"
              className={inp}
            />
            <input
              value={seo.focusKeyword || ''}
              onChange={(e) => setSeo({ ...seo, focusKeyword: e.target.value })}
              placeholder="Focus Keyword"
              className={inp}
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0c0c0b] border-t border-t-border flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-t-faint">Preserves all images, pricing, and category links untouched.</span>
          <div className="flex gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-t-border text-t-secondary text-xs">
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={saveInfo}
              className="inline-flex items-center gap-1.5 btn-gold px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
            >
              <Save size={13} /> {saving ? 'Saving…' : 'Save Information'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
