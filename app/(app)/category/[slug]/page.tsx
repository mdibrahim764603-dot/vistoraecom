'use client';
import { Suspense, useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart, Package, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  findCategoryBySlugOrName,
  MENU_SECTIONS,
  normKey,
  type CategoryDoc,
} from '@/lib/category-hierarchy';
import { getProductDisplayTitle } from '@/lib/product-system';
import { getCategoryHeroCover } from '@/lib/category-hero-covers';

interface Product {
  _id: string; name: string; modelCode?: string; sku?: string; description: string; price: number;
  originalPrice?: number; images: string[]; category: string; subcategory?: string;
  badge?: string; featured: boolean; newArrival: boolean; inStock: boolean;
}

const CATEGORY_DEFAULTS: Record<string, { name: string; description: string; image: string }> = {
  bathware:     { name: 'Bathware',     description: 'Luxury bath solutions for the modern home', image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1200&q=80' },
  kitchenware:  { name: 'Kitchenware',  description: 'Premium kitchen essentials crafted to perfection', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80' },
  tiles:        { name: 'Tiles',        description: 'Designer floor & wall tiles for every space', image: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=1200&q=80' },
  sanitaryware: { name: 'Sanitaryware', description: 'Modern sanitary solutions built to last', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1200&q=80' },
  showers:      { name: 'Showers',      description: 'Rain & steam shower systems for ultimate comfort', image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=1200&q=80' },
  faucets:      { name: 'Faucets',      description: 'Precision-engineered taps for every need', image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=1200&q=80' },
};

function CategoryPageContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const rawSlug = params?.slug ?? '';
  const slug = decodeURIComponent(rawSlug);
  const slugLower = normKey(slug);
  const isNewArrivalsOnly = searchParams.get('newArrival') === 'true';
  const querySuffix = isNewArrivalsOnly ? '?newArrival=true' : '';

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<CategoryDoc | null>(null);
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [priceLimits, setPriceLimits] = useState({ min: 0, max: 100000, sliderMax: 100000 });
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [loading, setLoading] = useState(true);

  const defaults = CATEGORY_DEFAULTS[slugLower] ?? {
    name: slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) : 'Collection',
    description: '',
    image: '',
  };

  useEffect(() => {
    setLoading(true);
    const prodUrl = `/api/products?category=${encodeURIComponent(slug)}${isNewArrivalsOnly ? '&newArrival=true' : ''}`;
    Promise.all([
      fetch('/api/categories?all=true').then((r) => r.json()),
      fetch(prodUrl).then((r) => r.json()),
    ])
      .then(([catData, prodData]) => {
        const loadedCategories: CategoryDoc[] =
          catData.success && Array.isArray(catData.data) ? catData.data : [];
        const match = findCategoryBySlugOrName(loadedCategories, slug);
        const loadedProducts: Product[] =
          prodData.success && Array.isArray(prodData.data)
            ? isNewArrivalsOnly
              ? prodData.data.filter((p: Product) => p.newArrival === true)
              : prodData.data
            : [];

        setCategories(loadedCategories);
        setCategory(match);
        setProducts(loadedProducts);

        const prices = loadedProducts.map((p) => Number(p.price)).filter(Number.isFinite);
        if (prices.length) {
          const min = Math.floor(Math.min(...prices));
          const max = Math.ceil(Math.max(...prices));
          setPriceLimits({ min, max, sliderMax: Math.max(max, min + 1) });
          setPriceRange({ min, max });
        } else {
          setPriceLimits({ min: 0, max: 1, sliderMax: 1 });
          setPriceRange({ min: 0, max: 1 });
        }
        setLoading(false);
      })
      .catch(() => {
        setProducts([]);
        setCategories([]);
        setCategory(null);
        setPriceLimits({ min: 0, max: 1, sliderMax: 1 });
        setPriceRange({ min: 0, max: 1 });
        setLoading(false);
      });
  }, [slug, isNewArrivalsOnly]);

  const matchedSection = MENU_SECTIONS.find((s) => s.section === slugLower);
  const isUndercounterPage = /under\s*-?\s*counter/i.test(`${slug} ${category?.name || ''}`);
  const mappedHero = getCategoryHeroCover(slug);

  const fallbackImage =
    category?.image ||
    (matchedSection
      ? categories.find((c) => normKey(c.menuSection) === matchedSection.section && c.image)?.image || defaults.image
      : defaults.image);

  const explicitHeroImage = (category?.heroImage || '').trim() || mappedHero?.image || '';
  const hasDedicatedHero = Boolean(explicitHeroImage);

  const info = {
    name:        (category?.name ?? defaults.name).trim(),
    description: category?.description || defaults.description,
    image:       explicitHeroImage || fallbackImage,
    alt:         mappedHero?.alt || (category?.name ?? defaults.name).trim(),
    mobilePos:   mappedHero?.mobilePosition || '',
  };

  // Build full dynamic breadcrumb chain (prepends New Arrivals when browsing New Arrivals)
  const breadcrumbs = useMemo(() => {
    const trail: { label: string; href: string }[] = [{ label: 'Home', href: '/' }];
    if (isNewArrivalsOnly) {
      trail.push({ label: 'New Arrivals', href: '/products?newArrival=true' });
    }
    const addedKeys = new Set<string>();

    if (category?.menuSection) {
      const sec = MENU_SECTIONS.find((s) => s.section === normKey(category.menuSection));
      if (sec && normKey(category.slug) !== sec.section && normKey(category.name) !== sec.section) {
        trail.push({ label: sec.label, href: `${sec.viewAllHref}${querySuffix}` });
        addedKeys.add(sec.section);
      }
    }

    const ancestors: CategoryDoc[] = [];
    let current = category;
    const seen = new Set<string>(category ? [String(category._id)] : []);
    while (current?.parentCategory) {
      const parent = findCategoryBySlugOrName(categories, current.parentCategory);
      if (!parent || seen.has(String(parent._id))) break;
      seen.add(String(parent._id));
      ancestors.unshift(parent);
      current = parent;
    }

    for (const anc of ancestors) {
      const key = normKey(anc.slug);
      if (!addedKeys.has(key)) {
        trail.push({ label: anc.name.trim(), href: `/category/${encodeURIComponent(anc.slug)}${querySuffix}` });
        addedKeys.add(key);
      }
    }

    trail.push({ label: info.name, href: `/category/${encodeURIComponent(slug)}${querySuffix}` });
    return trail;
  }, [category, categories, info.name, slug, isNewArrivalsOnly, querySuffix]);

  // Direct child categories/subcategories for sidebar navigation
  const childCategories = useMemo(() => {
    const menuCats = categories
      .filter((c) => c.active !== false && c.showInMenu !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

    if (matchedSection && !category) {
      return menuCats.filter((c) => {
        const p = normKey(c.parentCategory);
        return normKey(c.menuSection) === matchedSection.section && (!p || p === matchedSection.section);
      });
    }

    if (category) {
      const refs = new Set([normKey(category.name), normKey(category.slug), slugLower]);
      return menuCats.filter((c) => {
        if (String(c._id) === String(category._id)) return false;
        const p = normKey(c.parentCategory);
        return Boolean(p) && refs.has(p);
      });
    }

    return [];
  }, [categories, category, matchedSection, slugLower]);

  // Sibling subcategories when viewing a leaf subcategory
  const siblingCategories = useMemo(() => {
    if (childCategories.length > 0 || !category?.parentCategory) return [];
    const parentKey = normKey(category.parentCategory);
    return categories
      .filter(
        (c) =>
          c.active !== false &&
          c.showInMenu !== false &&
          normKey(c.parentCategory) === parentKey
      )
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
  }, [categories, category, childCategories.length]);

  const sidebarItems = childCategories.length > 0 ? childCategories : siblingCategories;
  const sidebarHeading =
    childCategories.length > 0
      ? matchedSection && !category
        ? `${info.name} Categories`
        : 'Subcategories'
      : category?.parentCategory
        ? `More in ${category.parentCategory}`
        : 'Subcategories';

  const rangeSpan = Math.max(1, priceLimits.sliderMax - priceLimits.min);
  const minThumbPosition = ((priceRange.min - priceLimits.min) / rangeSpan) * 100;
  const maxThumbPosition = ((priceRange.max - priceLimits.min) / rangeSpan) * 100;
  const rangeStep = Math.max(1, Math.floor(rangeSpan / 500));

  const filteredProducts = products.filter((product) => {
    const hasPrice =
      product.price !== undefined &&
      product.price !== null &&
      Number.isFinite(Number(product.price));
    return hasPrice
      ? Number(product.price) >= priceRange.min && Number(product.price) <= priceRange.max
      : priceRange.min <= priceLimits.min && priceRange.max >= priceLimits.max;
  });

  const clearFilters = () => {
    setPriceRange({ min: priceLimits.min, max: priceLimits.max });
  };

  const addToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex((i: { _id: string }) => i._id === product._id);
    if (idx > -1) cart[idx].quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Breadcrumb bar */}
      <div className="border-b border-t-border bg-t-surface/60 py-3">
        <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-6 flex flex-wrap items-center gap-1.5 text-xs">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.href}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight size={12} className="text-t-faint" />}
                {isLast ? (
                  <span className="text-[#c9a96e] font-medium">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="text-t-muted hover:text-[#c9a96e] transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      {/* Hero banner */}
      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden bg-[#0a0a0a]">
        {info.image && (
          <img
            src={info.image}
            alt={info.alt}
            style={info.mobilePos ? { objectPosition: info.mobilePos } : undefined}
            className={`w-full h-full object-cover ${info.mobilePos ? 'md:!object-center' : ''}`}
          />
        )}
        <div
          className={
            hasDedicatedHero
              ? 'absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent sm:from-black/75 sm:via-black/25 sm:to-transparent'
              : 'absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30'
          }
        />
        {hasDedicatedHero && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden" />
        )}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 md:p-12 max-w-7xl mx-auto">
          <div className={hasDedicatedHero ? 'max-w-[78%] sm:max-w-[60%] md:max-w-[48%]' : ''}>
            <div className="flex items-center gap-4 mb-2">
              <div className="h-px w-8 bg-[#c9a96e]/50" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">
                {isNewArrivalsOnly ? 'New Arrivals' : 'Collection'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-light text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {isNewArrivalsOnly ? `${info.name} — New Arrivals` : info.name}
            </h1>
            {info.description && (
              <p className="text-white/75 mt-2 text-xs sm:text-sm md:text-base max-w-2xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                {info.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Products & sidebar */}
      <div className="max-w-7xl mx-auto px-6 py-14">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-t-card border border-t-border">
                <div className={`${isUndercounterPage ? 'aspect-[5/4]' : 'aspect-[4/5]'} w-full shimmer`} />
                <div className="p-4 space-y-2">
                  <div className="h-4 shimmer rounded w-3/4" />
                  <div className="h-3 shimmer rounded w-1/2" />
                  <div className="h-8 shimmer rounded mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 text-t-faint">
            <Package size={56} className="mx-auto mb-4 opacity-20" />
            <p className="text-xl mb-2">
              {isNewArrivalsOnly
                ? `No new arrivals yet in ${info.name}`
                : `No products yet in ${info.name}`}
            </p>
            <p className="text-sm mb-6">Check back soon — new items are being added.</p>
            <div className="flex flex-wrap justify-center gap-3">
              {isNewArrivalsOnly && (
                <Link
                  href={`/category/${encodeURIComponent(slug)}`}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#c9a96e]/40 text-[#c9a96e] text-xs font-semibold uppercase tracking-wider hover:bg-[#c9a96e]/10 transition-colors"
                >
                  View All {info.name}
                </Link>
              )}
              <Link
                href={isNewArrivalsOnly ? '/products?newArrival=true' : '/products'}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#c9a96e] text-black text-xs font-bold uppercase tracking-wider hover:bg-[#e0c080] transition-colors"
              >
                {isNewArrivalsOnly ? 'View All New Arrivals' : 'Browse All Products'}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-8 items-start">
            <aside className="space-y-5 lg:sticky lg:top-24">
              {/* Price Range */}
              <section className="bg-t-card border border-t-border rounded-xl p-5">
                <h2 className="text-t-primary text-sm font-semibold">Price Range</h2>
                <div className="relative h-8 mt-4">
                  <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 rounded-full bg-t-border" />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 h-1 rounded-full bg-[#c9a96e]"
                    style={{ left: `${minThumbPosition}%`, right: `${100 - maxThumbPosition}%` }}
                  />
                  <input
                    type="range"
                    aria-label="Minimum price"
                    min={priceLimits.min}
                    max={priceLimits.sliderMax}
                    step={rangeStep}
                    value={priceRange.min}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setPriceRange((current) => ({ ...current, min: Math.min(value, current.max) }));
                    }}
                    className="price-range-input"
                    style={{ zIndex: priceRange.min > priceLimits.min + rangeSpan * 0.7 ? 5 : 3 }}
                  />
                  <input
                    type="range"
                    aria-label="Maximum price"
                    min={priceLimits.min}
                    max={priceLimits.sliderMax}
                    step={rangeStep}
                    value={priceRange.max}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setPriceRange((current) => ({ ...current, max: Math.max(value, current.min) }));
                    }}
                    className="price-range-input"
                    style={{ zIndex: priceRange.max < priceLimits.min + rangeSpan * 0.3 ? 5 : 4 }}
                  />
                </div>
                <div className="flex justify-between text-xs text-t-secondary mt-1">
                  <span>৳{priceRange.min.toLocaleString()}</span>
                  <span>৳{priceRange.max.toLocaleString()}</span>
                </div>
              </section>

              {/* Hierarchical Categories / Subcategories Navigation */}
              {sidebarItems.length > 0 && (
                <section className="bg-t-card border border-t-border rounded-xl overflow-hidden">
                  <h2 className="text-t-primary text-sm font-semibold px-5 py-4 border-b border-t-border">
                    {sidebarHeading}
                  </h2>
                  <div className="divide-y divide-t-border">
                    {siblingCategories.length > 0 && category?.parentCategory && (
                      <Link
                        href={`/category/${encodeURIComponent(
                          findCategoryBySlugOrName(categories, category.parentCategory)?.slug ||
                            category.parentCategory
                        )}${querySuffix}`}
                        className="w-full flex items-center justify-between gap-3 px-5 py-3 text-left text-xs font-semibold tracking-wider uppercase text-[#c9a96e] hover:bg-t-bg transition-colors"
                      >
                        <span>All {category.parentCategory}</span>
                        <ChevronRight size={14} />
                      </Link>
                    )}
                    {sidebarItems.map((item) => {
                      const isCurrent = normKey(item.slug) === slugLower;
                      return (
                        <Link
                          key={item._id}
                          href={`/category/${encodeURIComponent(item.slug)}${querySuffix}`}
                          className={`w-full flex items-center justify-between gap-3 px-5 py-3 text-left text-sm transition-colors ${
                            isCurrent
                              ? 'text-[#c9a96e] bg-[#c9a96e]/8 font-medium'
                              : 'text-t-secondary hover:text-t-primary hover:bg-t-bg'
                          }`}
                        >
                          <span className="truncate">{item.name.trim()}</span>
                          <ChevronRight size={14} className={isCurrent ? 'text-[#c9a96e]' : 'text-t-muted'} />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {(priceRange.min > priceLimits.min || priceRange.max < priceLimits.max) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="w-full rounded-lg border border-t-border px-4 py-2.5 text-sm text-t-secondary hover:text-t-primary hover:border-[#c9a96e]/40 transition-colors"
                >
                  Reset price filter
                </button>
              )}
            </aside>

            <div className="min-w-0">
              <p className="text-t-muted text-sm mb-6">
                {filteredProducts.length} {isNewArrivalsOnly ? 'new arrival ' : ''}product{filteredProducts.length !== 1 ? 's' : ''}
              </p>
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 text-t-faint bg-t-card border border-t-border rounded-2xl">
                  <Package size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="text-lg text-t-secondary mb-2">No products match these filters</p>
                  <button type="button" onClick={clearFilters} className="text-sm text-[#c9a96e] hover:underline">
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((p) => (
                    <Link
                      key={p._id}
                      href={`/products/${p._id}`}
                      className="group bg-t-card border border-t-border rounded-2xl overflow-hidden hover:border-[#c9a96e]/20 transition-all duration-300 block"
                    >
                      <div className={`relative w-full overflow-hidden ${isUndercounterPage ? 'aspect-[5/4] bg-white' : 'aspect-[4/5] bg-t-elevated'}`}>
                        {p.images?.[0] ? (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className={`w-full h-full ${isUndercounterPage ? 'object-contain p-2' : 'object-cover object-center'} group-hover:scale-105 transition-transform duration-500`}
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-t-faint">
                            <Package size={40} />
                          </div>
                        )}
                        {p.badge && (
                          <span className="absolute top-3 left-3 text-[10px] font-medium bg-[#c9a96e] text-black px-2.5 py-1 rounded-full tracking-wide">
                            {p.badge}
                          </span>
                        )}
                        {p.newArrival && !p.badge && (
                          <span className="absolute top-3 left-3 text-[10px] font-medium bg-blue-500 text-white px-2.5 py-1 rounded-full tracking-wide">
                            New
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        <h3 className="text-t-primary font-medium text-sm mb-1 line-clamp-1">{getProductDisplayTitle(p)}</h3>
                        {p.description && (
                          <p className="text-t-faint text-xs mb-3 line-clamp-2">{p.description}</p>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#c9a96e] font-bold text-sm">
                            ৳{(Number(p.price) || 0).toLocaleString()}
                          </span>
                          <button
                            onClick={(e) => addToCart(e, p)}
                            className="flex items-center gap-1.5 bg-[#c9a96e]/10 hover:bg-[#c9a96e] text-[#c9a96e] hover:text-black text-xs px-3 py-1.5 rounded-lg transition-all duration-300 border border-[#c9a96e]/20 hover:border-[#c9a96e]"
                          >
                            <ShoppingCart size={12} /> Add
                          </button>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-t-bg">
          <Navbar />
          <div className="flex items-center justify-center h-96">
            <div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      }
    >
      <CategoryPageContent />
    </Suspense>
  );
}
