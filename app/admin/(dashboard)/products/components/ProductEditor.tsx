'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  X, Eye, Save, Send, Plus, Trash2, GripVertical, CheckCircle2,
  Circle, ArrowUp, ArrowDown, Search, AlertTriangle, Sparkles,
} from 'lucide-react';
import { ImgUpload, inp, label } from '../../components/ui';
import GalleryUploadSection from './GalleryUploadSection';
import ShowcaseEditorSection from './ShowcaseEditorSection';
import LiveProductPreview from './LiveProductPreview';
import type {
  IGalleryImage,
  IKeyFeature,
  IProductSeo,
  IProductShowcase,
  IProductSpecification,
  IRelatedProductsConfig,
} from '@/lib/models/Product';
import {
  computeProductCompletion,
  getNormalizedGallerySlots,
  normalizeProductShowcase,
  resolveCategoryTemplate,
  syncLegacyImagesFromGallery,
  type CategoryTemplateData,
  type ProductRecord,
} from '@/lib/product-system';

const FEATURE_ICONS = [
  'Check', 'Shield', 'Sparkles', 'Droplets', 'Layers', 'Award', 'Zap', 'Star', 'Ruler', 'Truck', 'Wrench', 'RefreshCw',
];

const OFFER_ICONS = [
  { value: 'Shield', emoji: '🛡️' },
  { value: 'Truck', emoji: '🚚' },
  { value: 'Wrench', emoji: '🔧' },
  { value: 'RefreshCw', emoji: '🔄' },
  { value: 'Star', emoji: '⭐' },
  { value: 'Check', emoji: '✅' },
  { value: 'Package', emoji: '📦' },
  { value: 'Gift', emoji: '🎁' },
  { value: 'Award', emoji: '🏆' },
  { value: 'Zap', emoji: '⚡' },
  { value: 'Clock', emoji: '⏰' },
  { value: 'Heart', emoji: '❤️' },
];

type SectionTab =
  | 'basic'
  | 'gallery'
  | 'features'
  | 'specs'
  | 'showcase'
  | 'seo'
  | 'related';

interface ProductEditorProps {
  initialProduct?: ProductRecord | null;
  categories: { _id: string; name: string; parentCategory?: string; slug?: string }[];
  allProducts: ProductRecord[];
  templates: CategoryTemplateData[];
  onClose: () => void;
  onSaved: (saved: ProductRecord, mode: 'draft' | 'published') => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function ProductEditor({
  initialProduct,
  categories,
  allProducts,
  templates,
  onClose,
  onSaved,
  onToast,
}: ProductEditorProps) {
  const isEdit = Boolean(initialProduct?._id);

  // Form state initialized non-destructively from existing product or clean defaults
  const [name, setName] = useState(initialProduct?.name || '');
  const [modelCode, setModelCode] = useState(initialProduct?.modelCode || '');
  const [sku, setSku] = useState(initialProduct?.sku || '');
  const [brand, setBrand] = useState(initialProduct?.brand || 'VISTORA');
  const [category, setCategory] = useState(initialProduct?.category || '');
  const [subcategory, setSubcategory] = useState(initialProduct?.subcategory || '');
  const [regularPrice, setRegularPrice] = useState<string>(
    initialProduct?.originalPrice
      ? String(initialProduct.originalPrice)
      : initialProduct?.price !== undefined
        ? String(initialProduct.price)
        : ''
  );
  const [discountPrice, setDiscountPrice] = useState<string>(
    initialProduct?.originalPrice && initialProduct.price !== undefined
      ? String(initialProduct.price)
      : ''
  );
  const [badge, setBadge] = useState(initialProduct?.badge || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [descriptionDetail, setDescriptionDetail] = useState(initialProduct?.descriptionDetail || '');
  const [descriptionImage, setDescriptionImage] = useState(initialProduct?.descriptionImage || '');
  const [colorsText, setColorsText] = useState((initialProduct?.colors || []).join(', '));
  const [finishesText, setFinishesText] = useState((initialProduct?.finishes || []).join(', '));
  const [inStock, setInStock] = useState(initialProduct?.inStock !== false);
  const [featured, setFeatured] = useState(Boolean(initialProduct?.featured));
  const [newArrival, setNewArrival] = useState(Boolean(initialProduct?.newArrival));
  const [featuredInNewArrivals, setFeaturedInNewArrivals] = useState(
    Boolean(initialProduct?.featuredInNewArrivals)
  );
  const [visibility, setVisibility] = useState<'public' | 'hidden'>(
    initialProduct?.visibility === 'hidden' ? 'hidden' : 'public'
  );
  const [publishStatus, setPublishStatus] = useState<'published' | 'draft'>(
    initialProduct?.publishStatus === 'draft' ? 'draft' : 'published'
  );
  const [offers, setOffers] = useState<{ icon: string; label: string }[]>(
    initialProduct?.offers || []
  );

  // Section 02: Gallery
  const [gallerySlots, setGallerySlots] = useState<IGalleryImage[]>(() =>
    getNormalizedGallerySlots(initialProduct || {})
  );

  // Section 03: Key Features
  const [keyFeatures, setKeyFeatures] = useState<IKeyFeature[]>(
    initialProduct?.keyFeatures || []
  );
  const [dragFeatIdx, setDragFeatIdx] = useState<number | null>(null);

  // Section 04: Technical Specifications + Optional Detail Notes
  const [specifications, setSpecifications] = useState<IProductSpecification[]>(
    initialProduct?.specifications || []
  );
  const [detailNotes, setDetailNotes] = useState({
    flush: initialProduct?.detailNotes?.flush || '',
    finish: initialProduct?.detailNotes?.finish || '',
    fit: initialProduct?.detailNotes?.fit || '',
  });

  // Section 05: Showcase
  const [showcase, setShowcase] = useState<Required<IProductShowcase>>(() =>
    normalizeProductShowcase(initialProduct?.showcase)
  );

  // Section 06: SEO
  const [seo, setSeo] = useState<IProductSeo>({
    title: initialProduct?.seo?.title || '',
    metaDescription: initialProduct?.seo?.metaDescription || '',
    slug: initialProduct?.seo?.slug || initialProduct?.slug || '',
    focusKeyword: initialProduct?.seo?.focusKeyword || '',
    canonicalUrl: initialProduct?.seo?.canonicalUrl || '',
    ogTitle: initialProduct?.seo?.ogTitle || '',
    ogDescription: initialProduct?.seo?.ogDescription || '',
    ogImage: initialProduct?.seo?.ogImage || '',
  });

  // Section 07: Related Products
  const [relatedConfig, setRelatedConfig] = useState<IRelatedProductsConfig>({
    enabled: initialProduct?.relatedConfig?.enabled !== false,
    autoRecommend: initialProduct?.relatedConfig?.autoRecommend !== false,
    productIds: initialProduct?.relatedConfig?.productIds || [],
  });
  const [relatedSearch, setRelatedSearch] = useState('');

  // UI state
  const [activeTab, setActiveTab] = useState<SectionTab>('basic');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  // Unsaved changes browser warning
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  // Dynamic category template based on selected category/subcategory
  const activeTemplate = useMemo(
    () => resolveCategoryTemplate(category, subcategory, templates),
    [category, subcategory, templates]
  );

  // Compute effective price/originalPrice preserving existing Vistora semantics:
  // If discountPrice is provided and < regularPrice -> price = discountPrice, originalPrice = regularPrice
  // Otherwise -> price = regularPrice, originalPrice = undefined
  const computedPricing = useMemo(() => {
    const reg = Number(regularPrice);
    const disc = discountPrice.trim() ? Number(discountPrice) : NaN;
    if (Number.isFinite(disc) && disc > 0 && Number.isFinite(reg) && reg > disc) {
      return { price: disc, originalPrice: reg };
    }
    return {
      price: Number.isFinite(reg) ? reg : 0,
      originalPrice: undefined,
    };
  }, [regularPrice, discountPrice]);

  // Build live ProductRecord snapshot for preview & completion indicator
  const draftRecord: ProductRecord = useMemo(() => {
    const images = syncLegacyImagesFromGallery(gallerySlots);
    return {
      _id: initialProduct?._id || 'preview',
      name: name.trim() || 'Untitled Product',
      modelCode: modelCode.trim(),
      sku: sku.trim(),
      brand: brand.trim() || 'VISTORA',
      slug: seo.slug?.trim() || initialProduct?.slug || '',
      description,
      descriptionDetail,
      descriptionImage,
      price: computedPricing.price,
      originalPrice: computedPricing.originalPrice,
      images,
      galleryImages: gallerySlots,
      category,
      subcategory,
      colors: colorsText.split(',').map((s) => s.trim()).filter(Boolean),
      finishes: finishesText.split(',').map((s) => s.trim()).filter(Boolean),
      badge: badge.trim() || undefined,
      featured,
      newArrival,
      featuredInNewArrivals,
      inStock,
      visibility,
      publishStatus,
      offers,
      keyFeatures,
      specifications,
      detailNotes,
      showcase,
      seo,
      relatedConfig,
    };
  }, [
    initialProduct, name, modelCode, sku, brand, seo, description, descriptionDetail,
    descriptionImage, computedPricing, gallerySlots, category, subcategory,
    colorsText, finishesText, badge, featured, newArrival, featuredInNewArrivals,
    inStock, visibility, publishStatus, offers, keyFeatures, specifications,
    detailNotes, showcase, relatedConfig,
  ]);

  const completion = useMemo(() => computeProductCompletion(draftRecord), [draftRecord]);

  const previewRelated = useMemo(() => {
    if (relatedConfig.enabled === false) return [];
    const manual = (relatedConfig.productIds || [])
      .map((id) => allProducts.find((p) => p._id === id))
      .filter((p): p is ProductRecord => Boolean(p));
    if (manual.length >= 4 || relatedConfig.autoRecommend === false) return manual.slice(0, 4);
    const usedIds = new Set([initialProduct?._id, ...manual.map((p) => p._id)]);
    const auto = allProducts.filter(
      (p) => !usedIds.has(p._id) && (!category || p.category.toLowerCase() === category.toLowerCase())
    );
    return [...manual, ...auto].slice(0, 4);
  }, [relatedConfig, allProducts, initialProduct?._id, category]);

  // Apply category template fields non-destructively (never deletes existing entered specs!)
  const applyTemplateSpecs = () => {
    const existingNames = new Set(specifications.map((s) => s.name.trim().toLowerCase()));
    const toAdd: IProductSpecification[] = activeTemplate.fields
      .filter((f) => !existingNames.has(f.name.trim().toLowerCase()))
      .map((f, idx) => ({
        id: `spec_${f.id}_${Date.now()}_${idx}`,
        name: f.name,
        value: '',
        unit: f.unit || '',
        order: specifications.length + idx,
        visible: true,
      }));
    if (toAdd.length === 0) {
      onToast(`All ${activeTemplate.categoryLabel} template fields are already loaded.`);
      return;
    }
    setSpecifications([...specifications, ...toAdd]);
    markDirty();
    onToast(`Added ${toAdd.length} specification fields for ${activeTemplate.categoryLabel}.`);
  };

  const handleSubmit = async (targetStatus: 'draft' | 'published') => {
    if (!name.trim()) {
      onToast('Product Name is required.', 'error');
      setActiveTab('basic');
      return;
    }
    if (!category.trim()) {
      onToast('Main Category is required.', 'error');
      setActiveTab('basic');
      return;
    }
    if (!isEdit && targetStatus === 'published' && !gallerySlots[0]?.url?.trim()) {
      onToast('Image 01 (Main Product Image) is required to publish a new product. You can save as Draft instead.', 'error');
      setActiveTab('gallery');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        modelCode: modelCode.trim(),
        sku: sku.trim(),
        brand: brand.trim() || 'VISTORA',
        slug: seo.slug?.trim() || initialProduct?.slug || '',
        description,
        descriptionDetail,
        descriptionImage,
        price: computedPricing.price,
        originalPrice: computedPricing.originalPrice,
        galleryImages: gallerySlots,
        images: syncLegacyImagesFromGallery(gallerySlots),
        category,
        subcategory,
        colors: colorsText.split(',').map((s) => s.trim()).filter(Boolean),
        finishes: finishesText.split(',').map((s) => s.trim()).filter(Boolean),
        badge: badge.trim(),
        featured,
        newArrival,
        featuredInNewArrivals,
        inStock,
        visibility,
        publishStatus: targetStatus,
        offers,
        keyFeatures: keyFeatures.map((f, i) => ({ ...f, order: i })),
        specifications: specifications.map((s, i) => ({ ...s, order: i })),
        detailNotes,
        showcase,
        seo,
        relatedConfig,
      };

      const url = isEdit ? `/api/admin/products/${initialProduct!._id}` : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (d.success) {
        setDirty(false);
        setPublishStatus(targetStatus);
        onSaved(d.data, targetStatus);
      } else {
        onToast(d.message || 'Failed to save product', 'error');
      }
    } catch {
      onToast('Network error while saving product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const requestClose = () => {
    if (dirty) setConfirmCancel(true);
    else onClose();
  };

  const sectionTabs: { id: SectionTab; num: string; label: string; complete: boolean; badge?: string }[] = [
    { id: 'basic', num: '01', label: 'Basic Info', complete: Boolean(name.trim() && category.trim() && description.trim()) },
    { id: 'gallery', num: '02', label: 'Image Gallery', complete: completion.galleryCount >= 4, badge: `${completion.galleryCount}/4` },
    { id: 'features', num: '03', label: 'Key Features', complete: completion.hasKeyFeatures, badge: `${keyFeatures.filter((f) => f.enabled !== false && f.title.trim()).length}` },
    { id: 'specs', num: '04', label: 'Specifications', complete: completion.hasSpecifications, badge: `${specifications.filter((s) => s.value.trim()).length}` },
    { id: 'showcase', num: '05', label: 'Showcase', complete: completion.showcaseCount >= 2, badge: `${completion.showcaseCount}/4` },
    { id: 'seo', num: '06', label: 'SEO Settings', complete: completion.hasSeo },
    { id: 'related', num: '07', label: 'Related', complete: Boolean((relatedConfig.productIds || []).length > 0 || relatedConfig.autoRecommend) },
  ];

  // Lookup matching template field definition for rich input types (dropdown / multiselect / boolean / number)
  const getTemplateField = (specName: string) =>
    activeTemplate.fields.find((f) => f.name.trim().toLowerCase() === specName.trim().toLowerCase());

  const candidateRelated = allProducts
    .filter((p) => p._id !== initialProduct?._id && !(relatedConfig.productIds || []).includes(p._id))
    .filter((p) => {
      if (!relatedSearch.trim()) return true;
      const q = relatedSearch.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.modelCode || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    })
    .slice(0, 12);

  return (
    <div className="fixed inset-0 z-40 bg-black/85 backdrop-blur-sm flex flex-col">
      {showPreview && (
        <LiveProductPreview
          product={draftRecord}
          relatedProducts={previewRelated}
          onClose={() => setShowPreview(false)}
        />
      )}

      {confirmCancel && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle size={18} />
              <h4 className="font-semibold text-sm">Unsaved Changes</h4>
            </div>
            <p className="text-t-secondary text-xs leading-relaxed">
              You have unsaved edits on this product. Leave without saving?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmCancel(false)}
                className="flex-1 py-2 rounded-lg border border-t-border text-t-secondary text-xs hover:bg-t-card"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 rounded-lg bg-red-500/85 hover:bg-red-500 text-white text-xs font-medium"
              >
                Discard &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Sticky Editor Header */}
      <div className="h-16 px-5 sm:px-6 bg-[#0c0c0b] border-b border-t-border flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h3 className="text-t-primary font-semibold text-base truncate">
            {isEdit ? `Edit Product — ${initialProduct?.name}` : 'Add New Product'}
          </h3>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-t-card border border-t-border text-[#c9a96e]">
            {completion.percentage}% Complete · {completion.status}
          </span>
          {dirty && (
            <span className="text-[11px] text-amber-400 font-medium hidden md:inline">● Unsaved changes</span>
          )}
        </div>
        <button
          type="button"
          onClick={requestClose}
          className="p-2 text-t-muted hover:text-t-primary rounded-lg hover:bg-t-card"
        >
          <X size={18} />
        </button>
      </div>

      {/* Section Navigation Bar */}
      <div className="px-5 sm:px-6 py-2.5 bg-t-surface border-b border-t-border overflow-x-auto shrink-0">
        <div className="flex items-center gap-2 min-w-max">
          {sectionTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                activeTab === t.id
                  ? 'bg-[#c9a96e]/15 border-[#c9a96e]/50 text-[#c9a96e]'
                  : 'bg-t-card border-t-border text-t-secondary hover:text-t-primary hover:border-[#c9a96e]/25'
              }`}
            >
              {t.complete ? (
                <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
              ) : (
                <Circle size={13} className="text-t-faint shrink-0" />
              )}
              <span className="text-[10px] opacity-60">{t.num}</span>
              <span>{t.label}</span>
              {t.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-t-surface text-t-muted">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Scrollable Form Canvas */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-8 bg-t-bg">
        <div className="max-w-5xl mx-auto space-y-6">

          {/* ── 01. BASIC PRODUCT INFORMATION ── */}
          {activeTab === 'basic' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6 space-y-5">
              <div>
                <h4 className="text-t-primary font-semibold text-base">01. Basic Product Information</h4>
                <p className="text-t-faint text-xs mt-0.5">
                  Core catalog details. Changing category dynamically updates Specification &amp; Image guidelines without clearing entered data.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className={label}>Product Name *</label>
                  <input value={name} onChange={(e) => { setName(e.target.value); markDirty(); }} className={inp} placeholder="e.g. VT-0180126 One Piece Commode" />
                </div>
                <div>
                  <label className={label}>Brand</label>
                  <input value={brand} onChange={(e) => { setBrand(e.target.value); markDirty(); }} className={inp} placeholder="VISTORA" />
                </div>
                <div>
                  <label className={label}>Product Code / Model</label>
                  <input value={modelCode} onChange={(e) => { setModelCode(e.target.value); markDirty(); }} className={inp} placeholder="VT-0180126" />
                </div>
                <div>
                  <label className={label}>SKU</label>
                  <input value={sku} onChange={(e) => { setSku(e.target.value); markDirty(); }} className={inp} placeholder="VST-CMD-018" />
                </div>
                <div>
                  <label className={label}>Badge</label>
                  <input value={badge} onChange={(e) => { setBadge(e.target.value); markDirty(); }} className={inp} placeholder="New / Bestseller / Luxury" />
                </div>

                <div>
                  <label className={label}>Main Category *</label>
                  <select
                    value={category}
                    onChange={(e) => { setCategory(e.target.value); markDirty(); }}
                    className={inp}
                  >
                    <option value="">Select category</option>
                    {category && !categories.some((c) => c.name === category) && (
                      <option value={category}>{category} (existing)</option>
                    )}
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>
                        {c.parentCategory ? `${c.parentCategory} / ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label}>Subcategory</label>
                  <select
                    value={subcategory}
                    onChange={(e) => { setSubcategory(e.target.value); markDirty(); }}
                    className={inp}
                  >
                    <option value="">No subcategory</option>
                    {subcategory && !categories.some((c) => c.name === subcategory) && (
                      <option value={subcategory}>{subcategory} (existing)</option>
                    )}
                    {categories
                      .filter((c) => c.parentCategory && (!category || c.parentCategory === category))
                      .map((c) => (
                        <option key={c._id} value={c.name}>{c.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className={label}>Active Template Detected</label>
                  <div className="px-3.5 py-2.5 rounded-lg bg-t-card border border-[#c9a96e]/25 text-xs text-[#c9a96e] flex items-center gap-2">
                    <Sparkles size={13} /> {activeTemplate.categoryLabel}
                  </div>
                </div>

                <div>
                  <label className={label}>Regular Price (৳) *</label>
                  <input type="number" value={regularPrice} onChange={(e) => { setRegularPrice(e.target.value); markDirty(); }} className={inp} placeholder="0" />
                </div>
                <div>
                  <label className={label}>Discount Price (৳) <span className="normal-case text-t-faint">(optional)</span></label>
                  <input type="number" value={discountPrice} onChange={(e) => { setDiscountPrice(e.target.value); markDirty(); }} className={inp} placeholder="Leave blank if no discount" />
                </div>
                <div>
                  <label className={label}>Visibility</label>
                  <select value={visibility} onChange={(e) => { setVisibility(e.target.value as 'public' | 'hidden'); markDirty(); }} className={inp}>
                    <option value="public">Public (Visible on Storefront)</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>

                <div>
                  <label className={label}>Available Colors <span className="normal-case text-t-faint">(comma-separated)</span></label>
                  <input value={colorsText} onChange={(e) => { setColorsText(e.target.value); markDirty(); }} className={inp} placeholder="Glossy White, Matte Black" />
                </div>
                <div className="sm:col-span-2">
                  <label className={label}>Available Finishes <span className="normal-case text-t-faint">(comma-separated)</span></label>
                  <input value={finishesText} onChange={(e) => { setFinishesText(e.target.value); markDirty(); }} className={inp} placeholder="Nano Ceramic Glaze, Brushed Gold PVD" />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className={label}>Short Description</label>
                  <textarea rows={2} value={description} onChange={(e) => { setDescription(e.target.value); markDirty(); }} className={inp} placeholder="Concise summary displayed beside product pricing…" />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className={label}>Detailed Description</label>
                  <textarea rows={4} value={descriptionDetail} onChange={(e) => { setDescriptionDetail(e.target.value); markDirty(); }} className={inp} placeholder="In-depth product overview displayed in Section 02…" />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <ImgUpload
                    value={descriptionImage}
                    onChange={(u) => { setDescriptionImage(u); markDirty(); }}
                    label="Description Supporting Image (Optional)"
                  />
                </div>
              </div>

              {/* Status Toggles */}
              <div className="border-t border-t-border pt-4 flex flex-wrap gap-6">
                {[
                  { label: 'In Stock', checked: inStock, set: setInStock },
                  { label: 'Featured Product', checked: featured, set: setFeatured },
                  { label: 'New Arrival', checked: newArrival, set: setNewArrival },
                  { label: 'Featured in New Arrivals Menu', checked: featuredInNewArrivals, set: setFeaturedInNewArrivals },
                ].map((t) => (
                  <label key={t.label} className="flex items-center gap-2.5 cursor-pointer">
                    <div
                      onClick={() => { t.set(!t.checked); markDirty(); }}
                      className={`w-10 h-5 rounded-full transition-colors relative ${t.checked ? 'bg-[#c9a96e]' : 'bg-t-card border border-t-border'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${t.checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                    <span className="text-t-secondary text-xs">{t.label}</span>
                  </label>
                ))}
              </div>

              {/* Existing Offers / Service Badges */}
              <div className="border-t border-t-border pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className={label} style={{ marginBottom: 0 }}>Service &amp; Warranty Badges</label>
                    <p className="text-t-faint text-[11px]">Optional highlights shown below WhatsApp / Call buttons.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setOffers([...offers, { icon: 'Check', label: '' }]); markDirty(); }}
                    className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline"
                  >
                    <Plus size={12} /> Add Badge
                  </button>
                </div>
                {offers.map((o, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={o.icon}
                      onChange={(e) => {
                        const next = [...offers];
                        next[idx] = { ...next[idx], icon: e.target.value };
                        setOffers(next);
                        markDirty();
                      }}
                      className="bg-t-card border border-t-border text-t-primary text-xs px-2.5 py-2 rounded-lg"
                    >
                      {OFFER_ICONS.map((ic) => <option key={ic.value} value={ic.value}>{ic.emoji} {ic.value}</option>)}
                    </select>
                    <input
                      value={o.label}
                      onChange={(e) => {
                        const next = [...offers];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setOffers(next);
                        markDirty();
                      }}
                      className={inp}
                      placeholder="e.g. 5-Year Warranty"
                    />
                    <button
                      type="button"
                      onClick={() => { setOffers(offers.filter((_, j) => j !== idx)); markDirty(); }}
                      className="p-2 text-t-faint hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 02. PRODUCT IMAGE GALLERY (SECTION A) ── */}
          {activeTab === 'gallery' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6">
              <GalleryUploadSection
                slots={gallerySlots}
                guidelines={activeTemplate.galleryGuidelines}
                productName={name}
                onChange={(next) => { setGallerySlots(next); markDirty(); }}
              />
            </div>
          )}

          {/* ── 03. KEY FEATURES MANAGEMENT ── */}
          {activeTab === 'features' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-t-primary font-semibold text-base">03. Key Features</h4>
                  <p className="text-t-faint text-xs mt-0.5">
                    Add product selling points. Drag rows to reorder or toggle visibility per feature.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setKeyFeatures([
                      ...keyFeatures,
                      { id: `kf_${Date.now()}`, title: '', description: '', icon: 'Check', order: keyFeatures.length, enabled: true },
                    ]);
                    markDirty();
                  }}
                  className="inline-flex items-center gap-1.5 btn-gold text-xs px-4 py-2 rounded-lg"
                >
                  <Plus size={13} /> Add Feature
                </button>
              </div>

              {keyFeatures.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-t-border rounded-xl text-t-faint text-xs">
                  No key features added yet. Click &ldquo;Add Feature&rdquo; to highlight key benefits.
                </div>
              ) : (
                <div className="space-y-3">
                  {keyFeatures.map((feat, idx) => (
                    <div
                      key={feat.id}
                      draggable
                      onDragStart={() => setDragFeatIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragFeatIdx === null || dragFeatIdx === idx) return;
                        const next = [...keyFeatures];
                        const [moved] = next.splice(dragFeatIdx, 1);
                        next.splice(idx, 0, moved);
                        setKeyFeatures(next.map((f, i) => ({ ...f, order: i })));
                        setDragFeatIdx(null);
                        markDirty();
                      }}
                      className="bg-t-card border border-t-border rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-start"
                    >
                      <span className="text-t-faint hover:text-[#c9a96e] cursor-grab pt-2 hidden sm:block">
                        <GripVertical size={15} />
                      </span>
                      <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          value={feat.title}
                          onChange={(e) => {
                            const next = [...keyFeatures];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setKeyFeatures(next);
                            markDirty();
                          }}
                          className={inp}
                          placeholder="Feature title (e.g. Rimless Tornado Flush)"
                        />
                        <input
                          value={feat.description || ''}
                          onChange={(e) => {
                            const next = [...keyFeatures];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setKeyFeatures(next);
                            markDirty();
                          }}
                          className={inp}
                          placeholder="Short description (optional)"
                        />
                        <div className="flex items-center gap-2">
                          <select
                            value={feat.icon || 'Check'}
                            onChange={(e) => {
                              const next = [...keyFeatures];
                              next[idx] = { ...next[idx], icon: e.target.value };
                              setKeyFeatures(next);
                              markDirty();
                            }}
                            className={inp}
                          >
                            {FEATURE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...keyFeatures];
                              next[idx] = { ...next[idx], enabled: !next[idx].enabled };
                              setKeyFeatures(next);
                              markDirty();
                            }}
                            className={`px-2.5 py-2 rounded-lg text-[11px] font-medium border shrink-0 ${
                              feat.enabled !== false
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                : 'bg-t-surface border-t-border text-t-faint'
                            }`}
                          >
                            {feat.enabled !== false ? 'On' : 'Off'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setKeyFeatures(keyFeatures.filter((_, j) => j !== idx));
                              markDirty();
                            }}
                            className="p-2 text-t-faint hover:text-red-400 shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── 04. TECHNICAL SPECIFICATIONS ── */}
          {activeTab === 'specs' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-t-primary font-semibold text-base">04. Technical Specifications</h4>
                  <p className="text-t-faint text-xs mt-0.5">
                    Matched Template: <strong className="text-[#c9a96e]">{activeTemplate.categoryLabel}</strong>. Empty specification rows are automatically hidden on the frontend.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={applyTemplateSpecs}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#c9a96e]/40 text-[#c9a96e] hover:bg-[#c9a96e]/10 text-xs font-medium"
                  >
                    <Sparkles size={13} /> Load {activeTemplate.categoryLabel} Template
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSpecifications([
                        ...specifications,
                        { id: `sp_${Date.now()}`, name: '', value: '', unit: '', order: specifications.length, visible: true },
                      ]);
                      markDirty();
                    }}
                    className="inline-flex items-center gap-1.5 btn-gold text-xs px-4 py-2 rounded-lg"
                  >
                    <Plus size={13} /> Add Custom Spec
                  </button>
                </div>
              </div>

              {specifications.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-t-border rounded-xl space-y-3">
                  <p className="text-t-faint text-xs">
                    No specifications added yet for this product.
                  </p>
                  <button
                    type="button"
                    onClick={applyTemplateSpecs}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#c9a96e]/15 text-[#c9a96e] text-xs font-medium hover:bg-[#c9a96e]/25"
                  >
                    <Sparkles size={13} /> Load Suggested {activeTemplate.categoryLabel} Fields
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {specifications.map((spec, idx) => {
                    const tplField = getTemplateField(spec.name);
                    return (
                      <div
                        key={spec.id}
                        className="bg-t-card border border-t-border rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                      >
                        <div className="sm:col-span-4">
                          <input
                            value={spec.name}
                            onChange={(e) => {
                              const next = [...specifications];
                              next[idx] = { ...next[idx], name: e.target.value };
                              setSpecifications(next);
                              markDirty();
                            }}
                            className={inp}
                            placeholder="Specification Name"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          {tplField?.type === 'dropdown' && tplField.options?.length ? (
                            <select
                              value={spec.value}
                              onChange={(e) => {
                                const next = [...specifications];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setSpecifications(next);
                                markDirty();
                              }}
                              className={inp}
                            >
                              <option value="">Select value…</option>
                              {spec.value && !tplField.options.includes(spec.value) && (
                                <option value={spec.value}>{spec.value}</option>
                              )}
                              {tplField.options.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : tplField?.type === 'boolean' ? (
                            <select
                              value={spec.value}
                              onChange={(e) => {
                                const next = [...specifications];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setSpecifications(next);
                                markDirty();
                              }}
                              className={inp}
                            >
                              <option value="">Not specified</option>
                              <option value="Yes">Yes</option>
                              <option value="No">No</option>
                            </select>
                          ) : (
                            <input
                              type={tplField?.type === 'number' ? 'number' : 'text'}
                              value={spec.value}
                              onChange={(e) => {
                                const next = [...specifications];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setSpecifications(next);
                                markDirty();
                              }}
                              className={inp}
                              placeholder={tplField?.options?.length ? tplField.options.join(', ') : 'Value'}
                            />
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <input
                            value={spec.unit || ''}
                            onChange={(e) => {
                              const next = [...specifications];
                              next[idx] = { ...next[idx], unit: e.target.value };
                              setSpecifications(next);
                              markDirty();
                            }}
                            className={inp}
                            placeholder="Unit (mm)"
                          />
                        </div>

                        <div className="sm:col-span-2 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...specifications];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              setSpecifications(next);
                              markDirty();
                            }}
                            className="p-1.5 text-t-faint hover:text-t-primary disabled:opacity-25"
                            title="Move up"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === specifications.length - 1}
                            onClick={() => {
                              const next = [...specifications];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              setSpecifications(next);
                              markDirty();
                            }}
                            className="p-1.5 text-t-faint hover:text-t-primary disabled:opacity-25"
                            title="Move down"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...specifications];
                              next[idx] = { ...next[idx], visible: next[idx].visible === false };
                              setSpecifications(next);
                              markDirty();
                            }}
                            className={`px-2 py-1 rounded text-[10px] font-medium border ${
                              spec.visible !== false
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                : 'bg-t-surface border-t-border text-t-faint'
                            }`}
                          >
                            {spec.visible !== false ? 'Show' : 'Hide'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSpecifications(specifications.filter((_, j) => j !== idx));
                              markDirty();
                            }}
                            className="p-1.5 text-t-faint hover:text-red-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Optional Flush / Finish / Before-Installation Notes */}
              <div className="mt-6 pt-6 border-t border-t-border space-y-4">
                <div>
                  <h5 className="text-t-primary font-medium text-sm">Specification Notes &amp; Fit Check (Optional)</h5>
                  <p className="text-t-faint text-xs mt-0.5">
                    Displayed directly below the Technical Specifications table. Leave blank to hide.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={label}>Flush / Function Note</label>
                    <textarea
                      rows={2}
                      value={detailNotes.flush}
                      onChange={(e) => { setDetailNotes({ ...detailNotes, flush: e.target.value }); markDirty(); }}
                      className={inp}
                      placeholder="e.g. Water sweeps around the bowl and spirals towards the outlet."
                    />
                  </div>
                  <div>
                    <label className={label}>Surface Finish Note</label>
                    <textarea
                      rows={2}
                      value={detailNotes.finish}
                      onChange={(e) => { setDetailNotes({ ...detailNotes, finish: e.target.value }); markDirty(); }}
                      className={inp}
                      placeholder="e.g. A 1 mm nano glaze follows the curves of the white body."
                    />
                  </div>
                </div>
                <div>
                  <label className={label}>Before Installation / Fit Check Note</label>
                  <textarea
                    rows={2}
                    value={detailNotes.fit}
                    onChange={(e) => { setDetailNotes({ ...detailNotes, fit: e.target.value }); markDirty(); }}
                    className={inp}
                    placeholder="e.g. Confirm whether your floor outlet needs the 300 mm or 400 mm S-trap option."
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── 05. PREMIUM PRODUCT SHOWCASE (SECTION B) ── */}
          {activeTab === 'showcase' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6">
              <ShowcaseEditorSection
                showcase={showcase}
                onChange={(next) => { setShowcase(next); markDirty(); }}
              />
            </div>
          )}

          {/* ── 06. SEO SETTINGS ── */}
          {activeTab === 'seo' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6 space-y-5">
              <div>
                <h4 className="text-t-primary font-semibold text-base">06. SEO Settings</h4>
                <p className="text-t-faint text-xs mt-0.5">
                  Customize search engine metadata. Existing product URLs are preserved automatically.
                </p>
              </div>

              {/* Live Search Engine Preview */}
              <div className="bg-t-card border border-t-border rounded-xl p-4 space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-t-faint mb-2">Google Search Preview</p>
                <p className="text-xs text-emerald-400 truncate">
                  https://vistorabd.com/products/{seo.slug?.trim() || initialProduct?._id || 'product-slug'}
                </p>
                <p className="text-base text-blue-400 font-medium line-clamp-1">
                  {seo.title?.trim() || `${name || 'Product Name'} | VISTORA SANITARYWARE`}
                </p>
                <p className="text-xs text-t-secondary line-clamp-2">
                  {seo.metaDescription?.trim() ||
                    description?.trim() ||
                    `Shop ${name || 'premium sanitaryware'} from VISTORA Bangladesh.`}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={label}>SEO Title <span className="normal-case text-t-faint">({(seo.title || '').length}/60)</span></label>
                  <input value={seo.title || ''} onChange={(e) => { setSeo({ ...seo, title: e.target.value }); markDirty(); }} className={inp} placeholder={`${name || 'Product'} — VISTORA BD`} />
                </div>
                <div>
                  <label className={label}>Focus Keyword</label>
                  <input value={seo.focusKeyword || ''} onChange={(e) => { setSeo({ ...seo, focusKeyword: e.target.value }); markDirty(); }} className={inp} placeholder="e.g. one piece commode bangladesh" />
                </div>
                <div className="sm:col-span-2">
                  <label className={label}>Meta Description <span className="normal-case text-t-faint">({(seo.metaDescription || '').length}/160)</span></label>
                  <textarea rows={3} value={seo.metaDescription || ''} onChange={(e) => { setSeo({ ...seo, metaDescription: e.target.value }); markDirty(); }} className={inp} placeholder="Compelling search snippet description…" />
                </div>
                <div>
                  <label className={label}>Custom URL Slug <span className="normal-case text-t-faint">(optional)</span></label>
                  <input value={seo.slug || ''} onChange={(e) => { setSeo({ ...seo, slug: e.target.value }); markDirty(); }} className={inp} placeholder="leave blank to keep existing URL" />
                </div>
                <div>
                  <label className={label}>Canonical URL</label>
                  <input value={seo.canonicalUrl || ''} onChange={(e) => { setSeo({ ...seo, canonicalUrl: e.target.value }); markDirty(); }} className={inp} placeholder="https://vistorabd.com/products/..." />
                </div>
                <div>
                  <label className={label}>Open Graph Title</label>
                  <input value={seo.ogTitle || ''} onChange={(e) => { setSeo({ ...seo, ogTitle: e.target.value }); markDirty(); }} className={inp} />
                </div>
                <div>
                  <label className={label}>Open Graph Description</label>
                  <input value={seo.ogDescription || ''} onChange={(e) => { setSeo({ ...seo, ogDescription: e.target.value }); markDirty(); }} className={inp} />
                </div>
                <div className="sm:col-span-2">
                  <ImgUpload
                    value={seo.ogImage || ''}
                    onChange={(url) => { setSeo({ ...seo, ogImage: url }); markDirty(); }}
                    label="Open Graph Image (Optional — defaults to Main Product Image)"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── 07. RELATED PRODUCTS ── */}
          {activeTab === 'related' && (
            <div className="bg-t-elevated border border-t-border rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="text-t-primary font-semibold text-base">07. Related Products</h4>
                  <p className="text-t-faint text-xs mt-0.5">
                    Hand-pick complementary products and/or allow automatic category-based recommendations.
                  </p>
                </div>
                <div className="flex flex-wrap gap-5">
                  <label className="inline-flex items-center gap-2 text-xs text-t-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={relatedConfig.enabled !== false}
                      onChange={(e) => { setRelatedConfig({ ...relatedConfig, enabled: e.target.checked }); markDirty(); }}
                      className="accent-[#c9a96e]"
                    />
                    Show Related Section
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-t-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={relatedConfig.autoRecommend !== false}
                      onChange={(e) => { setRelatedConfig({ ...relatedConfig, autoRecommend: e.target.checked }); markDirty(); }}
                      className="accent-[#c9a96e]"
                    />
                    Auto Category Recommendations
                  </label>
                </div>
              </div>

              {/* Selected Related Products (Reorderable) */}
              {(relatedConfig.productIds || []).length > 0 && (
                <div className="space-y-2">
                  <label className={label}>Selected Related Products ({(relatedConfig.productIds || []).length})</label>
                  {(relatedConfig.productIds || []).map((pid, idx) => {
                    const p = allProducts.find((x) => x._id === pid);
                    if (!p) return null;
                    return (
                      <div key={pid} className="bg-t-card border border-t-border rounded-xl p-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {p.images?.[0] && (
                            <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-t-primary text-xs font-medium truncate">{p.name}</p>
                            <p className="text-t-faint text-[11px]">{p.category} · ৳{(Number(p.price) || 0).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...(relatedConfig.productIds || [])];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              setRelatedConfig({ ...relatedConfig, productIds: next });
                              markDirty();
                            }}
                            className="p-1.5 text-t-faint hover:text-t-primary disabled:opacity-25"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === (relatedConfig.productIds || []).length - 1}
                            onClick={() => {
                              const next = [...(relatedConfig.productIds || [])];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              setRelatedConfig({ ...relatedConfig, productIds: next });
                              markDirty();
                            }}
                            className="p-1.5 text-t-faint hover:text-t-primary disabled:opacity-25"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRelatedConfig({
                                ...relatedConfig,
                                productIds: (relatedConfig.productIds || []).filter((id) => id !== pid),
                              });
                              markDirty();
                            }}
                            className="p-1.5 text-t-faint hover:text-red-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Search & Add Related Products */}
              <div className="space-y-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-t-faint" />
                  <input
                    value={relatedSearch}
                    onChange={(e) => setRelatedSearch(e.target.value)}
                    placeholder="Search products by name, model, SKU, or category…"
                    className={`${inp} pl-9`}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {candidateRelated.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => {
                        setRelatedConfig({
                          ...relatedConfig,
                          productIds: [...(relatedConfig.productIds || []), p._id],
                        });
                        markDirty();
                      }}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-t-card border border-t-border hover:border-[#c9a96e]/40 text-left transition-colors"
                    >
                      {p.images?.[0] && (
                        <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-t-primary text-xs font-medium truncate">{p.name}</p>
                        <p className="text-t-faint text-[11px] truncate">{p.category}</p>
                      </div>
                      <Plus size={14} className="text-[#c9a96e] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="px-5 sm:px-6 py-3.5 bg-[#0c0c0b] border-t border-t-border flex flex-wrap items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={requestClose}
          className="px-4 py-2 rounded-lg border border-t-border text-t-secondary hover:text-t-primary hover:bg-t-card text-xs font-medium"
        >
          Cancel
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#c9a96e]/35 text-[#c9a96e] hover:bg-[#c9a96e]/10 text-xs font-medium"
          >
            <Eye size={14} /> Preview Product
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('draft')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-t-border bg-t-card hover:border-[#c9a96e]/40 text-t-primary text-xs font-medium disabled:opacity-50"
          >
            <Save size={14} /> {saving ? 'Saving…' : 'Save Draft'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('published')}
            className="inline-flex items-center gap-1.5 btn-gold px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
          >
            <Send size={13} /> {saving ? 'Saving…' : isEdit ? 'Update Product' : 'Publish Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
