'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Package, Plus, Pencil, Trash2, Search, Eye, Image as ImageIcon,
  FileText, ChevronLeft, ChevronRight, Info, SlidersHorizontal,
} from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm } from '../components/ui';
import ProductEditor from './components/ProductEditor';
import { QuickInfoDrawer, QuickMediaDrawer } from './components/QuickEditDrawers';
import {
  computeProductCompletion,
  getNormalizedGallerySlots,
  optimizeImageUrl,
  type CategoryTemplateData,
  type ProductRecord,
} from '@/lib/product-system';

type FilterKey =
  | 'all'
  | 'single_image'
  | 'missing_gallery'
  | 'missing_tech_drawing'
  | 'missing_showcase'
  | 'missing_features'
  | 'missing_specs'
  | 'missing_seo'
  | 'complete';

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All Products' },
  { key: 'single_image', label: 'Single Image' },
  { key: 'missing_gallery', label: 'Missing Gallery' },
  { key: 'missing_tech_drawing', label: 'Missing Tech Drawing' },
  { key: 'missing_showcase', label: 'Missing Showcase' },
  { key: 'missing_features', label: 'Missing Key Features' },
  { key: 'missing_specs', label: 'Missing Specifications' },
  { key: 'missing_seo', label: 'Missing SEO' },
  { key: 'complete', label: 'Fully Completed' },
];

const PAGE_SIZE = 20;

export default function AdminProductsPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<{ _id: string; name: string; parentCategory?: string; slug?: string }[]>([]);
  const [templates, setTemplates] = useState<CategoryTemplateData[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters, search, sort & pagination
  const [filterKey, setFilterKey] = useState<FilterKey>('all');
  const [catFilter, setCatFilter] = useState('');
  const [subFilter, setSubFilter] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'completion_desc' | 'completion_asc' | 'price_desc'>('newest');
  const [page, setPage] = useState(1);

  // Active modals/drawers
  const [editorProduct, setEditorProduct] = useState<ProductRecord | 'new' | null>(null);
  const [quickMediaProduct, setQuickMediaProduct] = useState<ProductRecord | null>(null);
  const [quickInfoProduct, setQuickInfoProduct] = useState<ProductRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [missingPopoverId, setMissingPopoverId] = useState<string | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadProducts = () => {
    setLoading(true);
    fetch('/api/admin/products')
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.data || []))
      .catch(() => {});
    fetch('/api/admin/category-templates')
      .then((r) => r.json())
      .then((d) => setTemplates(d.data || []))
      .catch(() => {});
  }, []);

  // Pre-compute completion stats for every product once
  const enriched = useMemo(
    () => products.map((p) => ({ product: p, stats: computeProductCompletion(p) })),
    [products]
  );

  // Summary KPI cards
  const summary = useMemo(() => {
    return {
      total: enriched.length,
      singleImage: enriched.filter((e) => e.stats.galleryCount === 1).length,
      completeGallery: enriched.filter((e) => e.stats.galleryCount >= 4).length,
      missingShowcase: enriched.filter((e) => e.stats.showcaseCount === 0).length,
      missingSpecs: enriched.filter((e) => !e.stats.hasSpecifications).length,
      missingSeo: enriched.filter((e) => !e.stats.hasSeo).length,
      fullyCompleted: enriched.filter((e) => e.stats.status === 'Complete').length,
    };
  }, [enriched]);

  const distinctCategories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort(),
    [products]
  );
  const distinctSubcategories = useMemo(
    () =>
      Array.from(
        new Set(
          products
            .filter((p) => !catFilter || p.category === catFilter)
            .map((p) => p.subcategory)
            .filter((s): s is string => Boolean(s))
        )
      ).sort(),
    [products, catFilter]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enriched.filter(({ product: p, stats }) => {
      if (catFilter && p.category !== catFilter) return false;
      if (subFilter && (p.subcategory || '') !== subFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.modelCode || ''} ${p.sku || ''} ${p.category} ${p.subcategory || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      switch (filterKey) {
        case 'single_image': return stats.galleryCount === 1;
        case 'missing_gallery': return stats.galleryCount < 4;
        case 'missing_tech_drawing': return !stats.hasTechDrawing;
        case 'missing_showcase': return stats.showcaseCount < 4;
        case 'missing_features': return !stats.hasKeyFeatures;
        case 'missing_specs': return !stats.hasSpecifications;
        case 'missing_seo': return !stats.hasSeo;
        case 'complete': return stats.status === 'Complete';
        default: return true;
      }
    });

    list.sort((a, b) => {
      if (sortBy === 'name') return a.product.name.localeCompare(b.product.name);
      if (sortBy === 'completion_desc') return b.stats.percentage - a.stats.percentage;
      if (sortBy === 'completion_asc') return a.stats.percentage - b.stats.percentage;
      if (sortBy === 'price_desc') return (Number(b.product.price) || 0) - (Number(a.product.price) || 0);
      return 0;
    });

    return list;
  }, [enriched, catFilter, subFilter, search, filterKey, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [filterKey, catFilter, subFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) {
      setProducts((prev) => prev.filter((p) => p._id !== id));
      showToast('Product deleted');
    } else {
      showToast(d.message || 'Delete failed', 'error');
    }
    setConfirmDelete(null);
  };

  const replaceInList = (updated: ProductRecord) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p._id === updated._id);
      return exists ? prev.map((p) => (p._id === updated._id ? updated : p)) : [updated, ...prev];
    });
  };

  const kpiCards: { label: string; value: number; filter: FilterKey; accent?: string }[] = [
    { label: 'Total Products', value: summary.total, filter: 'all' },
    { label: 'Single Image', value: summary.singleImage, filter: 'single_image', accent: 'text-amber-400' },
    { label: 'Complete Gallery', value: summary.completeGallery, filter: 'all', accent: 'text-emerald-400' },
    { label: 'Missing Showcase', value: summary.missingShowcase, filter: 'missing_showcase', accent: 'text-orange-400' },
    { label: 'Missing Specs', value: summary.missingSpecs, filter: 'missing_specs', accent: 'text-yellow-400' },
    { label: 'Missing SEO', value: summary.missingSeo, filter: 'missing_seo', accent: 'text-sky-400' },
    { label: 'Fully Completed', value: summary.fullyCompleted, filter: 'complete', accent: 'text-[#c9a96e]' },
  ];

  return (
    <AdminShell title="Products & Content Completion" toast={toast} setToast={setToast}>
      {confirmDelete && (
        <Confirm
          msg="Delete this product permanently?"
          onYes={() => handleDelete(confirmDelete)}
          onNo={() => setConfirmDelete(null)}
        />
      )}

      {/* Unified Add / Edit Product Form */}
      {editorProduct !== null && (
        <ProductEditor
          initialProduct={editorProduct === 'new' ? null : editorProduct}
          categories={categories}
          allProducts={products}
          templates={templates}
          onClose={() => setEditorProduct(null)}
          onSaved={(saved, mode) => {
            replaceInList(saved);
            setEditorProduct(null);
            showToast(mode === 'draft' ? 'Saved as draft!' : 'Product saved & published!');
          }}
          onToast={showToast}
        />
      )}

      {/* Quick Media Update Drawer */}
      {quickMediaProduct && (
        <QuickMediaDrawer
          product={quickMediaProduct}
          templates={templates}
          onClose={() => setQuickMediaProduct(null)}
          onSaved={(updated) => {
            replaceInList(updated);
            setQuickMediaProduct(null);
            showToast('Media updated!');
          }}
          onToast={showToast}
        />
      )}

      {/* Quick Info Update Drawer */}
      {quickInfoProduct && (
        <QuickInfoDrawer
          product={quickInfoProduct}
          templates={templates}
          onClose={() => setQuickInfoProduct(null)}
          onSaved={(updated) => {
            replaceInList(updated);
            setQuickInfoProduct(null);
            showToast('Product information updated!');
          }}
          onToast={showToast}
        />
      )}

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-t-primary">
            Products <span className="text-t-faint text-base">({filtered.length} / {products.length})</span>
          </h2>
          <p className="text-t-faint text-xs mt-0.5">
            Track gallery, showcase, specification, and SEO completion — upgrade existing products progressively without re-uploading.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="/admin/category-templates"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-t-border text-t-secondary hover:text-[#c9a96e] hover:border-[#c9a96e]/40 text-xs font-medium transition-colors"
          >
            <SlidersHorizontal size={13} /> Category Templates
          </a>
          <button
            type="button"
            onClick={() => setEditorProduct('new')}
            className="inline-flex items-center gap-2 btn-gold text-xs px-5 py-2.5 rounded-lg"
          >
            <Plus size={14} /> Add Product
          </button>
        </div>
      </div>

      {/* 7 Compact Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
        {kpiCards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setFilterKey(c.filter)}
            className={`text-left bg-t-card border rounded-xl p-3.5 transition-all hover:border-[#c9a96e]/40 ${
              filterKey === c.filter && c.filter !== 'all' ? 'border-[#c9a96e]' : 'border-t-border'
            }`}
          >
            <p className={`text-xl font-bold ${c.accent || 'text-t-primary'}`}>{c.value}</p>
            <p className="text-[11px] text-t-faint mt-0.5 leading-tight">{c.label}</p>
          </button>
        ))}
      </div>

      {/* Search + Category + Subcategory + Sort Bar */}
      <div className="bg-t-card border border-t-border rounded-2xl p-4 mb-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-t-faint" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, model code, or SKU…"
              className="w-full bg-t-surface border border-t-border text-t-primary text-xs pl-9 pr-3 py-2.5 rounded-lg outline-none focus:border-[#c9a96e]/50 placeholder-t-faint"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => { setCatFilter(e.target.value); setSubFilter(''); }}
            className="md:col-span-3 bg-t-surface border border-t-border text-t-secondary text-xs px-3 py-2.5 rounded-lg outline-none focus:border-[#c9a96e]/50"
          >
            <option value="">All Categories</option>
            {distinctCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={subFilter}
            onChange={(e) => setSubFilter(e.target.value)}
            className="md:col-span-2 bg-t-surface border border-t-border text-t-secondary text-xs px-3 py-2.5 rounded-lg outline-none focus:border-[#c9a96e]/50"
          >
            <option value="">All Subcategories</option>
            {distinctSubcategories.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="md:col-span-2 bg-t-surface border border-t-border text-t-secondary text-xs px-3 py-2.5 rounded-lg outline-none focus:border-[#c9a96e]/50"
          >
            <option value="newest">Sort: Newest</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="completion_asc">Completion: Low → High</option>
            <option value="completion_desc">Completion: High → Low</option>
            <option value="price_desc">Price: High → Low</option>
          </select>
        </div>

        {/* Completion Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilterKey(f.key)}
              className={`px-3 py-1 rounded-full text-[11px] border transition-colors ${
                filterKey === f.key
                  ? 'bg-[#c9a96e] border-[#c9a96e] text-black font-semibold'
                  : 'bg-t-surface border-t-border text-t-secondary hover:border-[#c9a96e]/40 hover:text-t-primary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Completion Table */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-16 shimmer rounded-xl" />)}
        </div>
      ) : paged.length === 0 ? (
        <div className="text-center py-20 text-t-faint bg-t-card border border-t-border rounded-2xl">
          <Package size={48} className="mx-auto mb-3 opacity-20" />
          <p className="text-sm">No products match the current filters.</p>
        </div>
      ) : (
        <div className="bg-t-card border border-t-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-t-border bg-t-surface/70 text-[10px] uppercase tracking-wider text-t-faint">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-3">Category</th>
                  <th className="py-3.5 px-3 text-center">Gallery</th>
                  <th className="py-3.5 px-3 text-center">Showcase</th>
                  <th className="py-3.5 px-3 text-center">Total Img</th>
                  <th className="py-3.5 px-3">Completion</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-t-border">
                {paged.map(({ product: p, stats }) => {
                  const thumb = getNormalizedGallerySlots(p).find((s) => s.url)?.url || p.images?.[0] || '';
                  const isDraft = p.publishStatus === 'draft';

                  return (
                    <tr key={p._id} className="hover:bg-t-elevated/60 transition-colors">
                      {/* Thumbnail + Name + Model */}
                      <td className="py-3 px-4 min-w-[230px]">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-t-surface border border-t-border shrink-0">
                            {thumb ? (
                              <img src={optimizeImageUrl(thumb, { width: 120 })} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-t-faint">
                                <Package size={16} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-t-primary font-medium truncate max-w-[200px]">{p.name}</p>
                            <p className="text-t-faint text-[11px] truncate">
                              {p.modelCode || p.sku ? `${p.modelCode || p.sku} · ` : ''}
                              ৳{(Number(p.price) || 0).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="text-t-secondary block">{p.category}</span>
                        {p.subcategory && <span className="text-[10px] text-t-faint">{p.subcategory}</span>}
                      </td>

                      {/* Gallery Count */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${stats.galleryCount >= 4 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-t-surface text-t-secondary'}`}>
                          {stats.galleryCount}/4
                        </span>
                      </td>

                      {/* Showcase Count */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${stats.showcaseCount >= 4 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-t-surface text-t-secondary'}`}>
                          {stats.showcaseCount}/4
                        </span>
                      </td>

                      {/* Total Images */}
                      <td className="py-3 px-3 text-center whitespace-nowrap text-t-secondary font-medium">
                        {stats.totalImages}/8
                      </td>

                      {/* Completion % + Missing Details Popover */}
                      <td className="py-3 px-3 min-w-[150px] relative">
                        <button
                          type="button"
                          onClick={() => setMissingPopoverId((cur) => (cur === p._id ? null : p._id))}
                          title={stats.missingItems.length ? `Missing: ${stats.missingItems.join(', ')}` : 'All sections complete'}
                          className="w-full text-left group"
                        >
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-t-primary font-semibold">{stats.percentage}%</span>
                            <span className="text-[10px] text-t-faint inline-flex items-center gap-0.5 group-hover:text-[#c9a96e]">
                              {stats.status}
                              {stats.missingItems.length > 0 && <Info size={10} />}
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-t-surface overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                stats.status === 'Complete'
                                  ? 'bg-emerald-400'
                                  : stats.status === 'In Progress'
                                    ? 'bg-[#c9a96e]'
                                    : 'bg-amber-500/80'
                              }`}
                              style={{ width: `${stats.percentage}%` }}
                            />
                          </div>
                        </button>

                        {missingPopoverId === p._id && stats.missingItems.length > 0 && (
                          <div className="absolute z-30 left-3 top-full mt-1 w-56 bg-[#0b0b0a] border border-[#c9a96e]/30 rounded-xl p-3 shadow-2xl">
                            <p className="text-[10px] uppercase tracking-wider text-[#c9a96e] font-semibold mb-1.5">
                              Missing Fields
                            </p>
                            <ul className="space-y-1 text-[11px] text-t-secondary">
                              {stats.missingItems.map((m) => (
                                <li key={m}>• {m}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </td>

                      {/* Published Status (independent from content completion) */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            isDraft
                              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                          }`}
                        >
                          {isDraft ? 'Draft' : 'Published'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={`/products/${p._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View Product"
                            className="p-1.5 rounded-lg text-t-muted hover:text-t-primary hover:bg-t-surface transition-colors"
                          >
                            <Eye size={14} />
                          </a>
                          <button
                            type="button"
                            onClick={() => setEditorProduct(p)}
                            title="Edit Full Product"
                            className="p-1.5 rounded-lg text-t-muted hover:text-[#c9a96e] hover:bg-t-surface transition-colors"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickMediaProduct(p)}
                            title="Quick Media Update (8 Slots)"
                            className="p-1.5 rounded-lg text-t-muted hover:text-[#c9a96e] hover:bg-t-surface transition-colors"
                          >
                            <ImageIcon size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickInfoProduct(p)}
                            title="Quick Information Update"
                            className="p-1.5 rounded-lg text-t-muted hover:text-[#c9a96e] hover:bg-t-surface transition-colors"
                          >
                            <FileText size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(p._id)}
                            title="Delete Product"
                            className="p-1.5 rounded-lg text-t-muted hover:text-red-400 hover:bg-t-surface transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-t-border flex items-center justify-between text-xs text-t-muted">
              <span>
                Page {page} of {totalPages} ({filtered.length} items)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-t-border hover:border-[#c9a96e]/40 disabled:opacity-30"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-t-border hover:border-[#c9a96e]/40 disabled:opacity-30"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
