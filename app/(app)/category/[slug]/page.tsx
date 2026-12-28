'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Package, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Product {
  _id: string; name: string; description: string; price: number;
  originalPrice?: number; images: string[]; category: string; subcategory?: string;
  badge?: string; featured: boolean; newArrival: boolean; inStock: boolean;
}

interface Category {
  _id: string; name: string; slug: string; image: string; description: string; parentCategory?: string;
}

const CATEGORY_DEFAULTS: Record<string, { name: string; description: string; image: string }> = {
  bathware:     { name: 'Bathware',     description: 'Luxury bath solutions for the modern home', image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1200&q=80' },
  kitchenware:  { name: 'Kitchenware', description: 'Premium kitchen essentials crafted to perfection', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80' },
  tiles:        { name: 'Tiles',       description: 'Designer floor & wall tiles for every space', image: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=1200&q=80' },
  sanitaryware: { name: 'Sanitaryware',description: 'Modern sanitary solutions built to last', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1200&q=80' },
  showers:      { name: 'Showers',     description: 'Rain & steam shower systems for ultimate comfort', image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=1200&q=80' },
  faucets:      { name: 'Faucets',     description: 'Precision-engineered taps for every need', image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=1200&q=80' },
};

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [priceLimits, setPriceLimits] = useState({ min: 0, max: 100000, sliderMax: 100000 });
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [loading, setLoading]   = useState(true);

  const defaults = CATEGORY_DEFAULTS[slug] ?? { name: slug.charAt(0).toUpperCase() + slug.slice(1), description: '', image: '' };

  useEffect(() => {
    // Fetch category info and products in parallel
    setLoading(true);
    setSelectedSubcategory('');
    Promise.all([
      fetch('/api/categories').then(r => r.json()),
      fetch(`/api/products?category=${encodeURIComponent(slug)}`).then(r => r.json()),
    ]).then(([catData, prodData]) => {
      const loadedCategories: Category[] = catData.success && Array.isArray(catData.data) ? catData.data : [];
      const match = loadedCategories.find(c => c.slug.toLowerCase() === slug.toLowerCase()) ?? null;
      const loadedProducts: Product[] = prodData.success && Array.isArray(prodData.data) ? prodData.data : [];
      setCategories(loadedCategories);
      setCategory(match);
      setProducts(loadedProducts);

      const prices = loadedProducts.map(p => Number(p.price)).filter(Number.isFinite);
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
    }).catch(() => {
      setProducts([]);
      setCategories([]);
      setCategory(null);
      setPriceLimits({ min: 0, max: 1, sliderMax: 1 });
      setPriceRange({ min: 0, max: 1 });
      setLoading(false);
    });
  }, [slug]);

  const info = {
    name:        category?.name        ?? defaults.name,
    description: category?.description ?? defaults.description,
    image:       category?.image       ?? defaults.image,
  };
  const parentReferences = [info.name, category?._id, category?.slug, slug]
    .filter((value): value is string => Boolean(value))
    .map(value => value.toLowerCase());
  const subcategories = categories.filter(c => parentReferences.includes(c.parentCategory?.toLowerCase() ?? ''));
  const selectedSubcategoryItem = subcategories.find(c =>
    c.slug.toLowerCase() === selectedSubcategory.toLowerCase() ||
    c.name.toLowerCase() === selectedSubcategory.toLowerCase()
  );
  const selectedSubcategoryValues = selectedSubcategoryItem
    ? [selectedSubcategoryItem.name, selectedSubcategoryItem.slug].map(value => value.toLowerCase())
    : [selectedSubcategory.toLowerCase()];
  const rangeSpan = Math.max(1, priceLimits.sliderMax - priceLimits.min);
  const minThumbPosition = ((priceRange.min - priceLimits.min) / rangeSpan) * 100;
  const maxThumbPosition = ((priceRange.max - priceLimits.min) / rangeSpan) * 100;
  const rangeStep = Math.max(1, Math.floor(rangeSpan / 500));
  const filteredProducts = products.filter(product => {
    const hasPrice = product.price !== undefined && product.price !== null && Number.isFinite(Number(product.price));
    const matchesPrice = hasPrice
      ? Number(product.price) >= priceRange.min && Number(product.price) <= priceRange.max
      : priceRange.min <= priceLimits.min && priceRange.max >= priceLimits.max;
    return matchesPrice && (!selectedSubcategory || selectedSubcategoryValues.includes(product.subcategory?.toLowerCase() ?? ''));
  });
  const clearFilters = () => {
    setSelectedSubcategory('');
    setPriceRange({ min: priceLimits.min, max: priceLimits.max });
  };

  const addToCart = (product: Product) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx  = cart.findIndex((i: { _id: string }) => i._id === product._id);
    if (idx > -1) cart[idx].quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Hero banner — text stays white for contrast over image */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        {info.image && (
          <img src={info.image} alt={info.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 max-w-7xl mx-auto">
          <Link href="/#categories" className="inline-flex items-center gap-2 text-white/50 hover:text-[#c9a96e] text-sm mb-3 transition-colors">
            <ArrowLeft size={14} /> Back to Categories
          </Link>
          <div className="flex items-center gap-4 mb-2">
            <div className="h-px w-8 bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Collection</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-light text-white">
            {info.name}
          </h1>
          {info.description && <p className="text-white/50 mt-2 text-sm md:text-base">{info.description}</p>}
        </div>
      </div>

      {/* Products grid */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-t-card border border-t-border">
                <div className="h-56 shimmer" />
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
            <p className="text-xl mb-2">No products yet in {info.name}</p>
            <p className="text-sm">Check back soon — new items are being added.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] gap-8 items-start">
            <aside className="space-y-5 lg:sticky lg:top-24">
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
                    onChange={event => {
                      const value = Number(event.target.value);
                      setPriceRange(current => ({ ...current, min: Math.min(value, current.max) }));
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
                    onChange={event => {
                      const value = Number(event.target.value);
                      setPriceRange(current => ({ ...current, max: Math.max(value, current.min) }));
                    }}
                    className="price-range-input"
                    style={{ zIndex: priceRange.max < priceLimits.min + rangeSpan * 0.3 ? 5 : 4 }}
                  />
                </div>
              </section>

              {subcategories.length > 0 && (
                <section className="bg-t-card border border-t-border rounded-xl overflow-hidden">
                  <h2 className="text-t-primary text-sm font-semibold px-5 py-4 border-b border-t-border">Subcategory</h2>
                  <div className="divide-y divide-t-border">
                    <button
                      type="button"
                      onClick={() => setSelectedSubcategory('')}
                      aria-pressed={!selectedSubcategory}
                      className={`w-full flex items-center justify-between gap-3 px-5 py-3 text-left text-sm transition-colors ${
                        !selectedSubcategory ? 'text-[#c9a96e] bg-[#c9a96e]/5' : 'text-t-secondary hover:text-t-primary hover:bg-t-bg'
                      }`}
                    >
                      <span>All subcategories</span>
                      <span className="text-xs text-t-muted">{products.length}</span>
                    </button>
                    {subcategories.map(subcategory => {
                      const count = products.filter(p => {
                        const value = p.subcategory?.toLowerCase();
                        return value === subcategory.name.toLowerCase() || value === subcategory.slug.toLowerCase();
                      }).length;
                      const selected = selectedSubcategory === subcategory.name;
                      return (
                        <button
                          key={subcategory._id}
                          type="button"
                          onClick={() => setSelectedSubcategory(selected ? '' : subcategory.name)}
                          aria-pressed={selected}
                          className={`w-full flex items-center justify-between gap-3 px-5 py-3 text-left text-sm transition-colors ${
                            selected ? 'text-[#c9a96e] bg-[#c9a96e]/5' : 'text-t-secondary hover:text-t-primary hover:bg-t-bg'
                          }`}
                        >
                          <span>{subcategory.name}</span>
                          <span className="flex items-center gap-2 text-xs text-t-muted">
                            {count}<ChevronRight size={14} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {(selectedSubcategory || priceRange.min > priceLimits.min || priceRange.max < priceLimits.max) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="w-full rounded-lg border border-t-border px-4 py-2.5 text-sm text-t-secondary hover:text-t-primary hover:border-[#c9a96e]/40 transition-colors"
                >
                  Reset filters
                </button>
              )}
            </aside>

            <div className="min-w-0">
              <p className="text-t-muted text-sm mb-6">
                {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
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
                  {filteredProducts.map(p => (
                    <Link key={p._id} href={`/products/${p._id}`} className="group bg-t-card border border-t-border rounded-2xl overflow-hidden hover:border-[#c9a96e]/20 transition-all duration-300 block">
                      <div className="relative h-56 overflow-hidden bg-t-elevated">
                        {p.images?.[0] ? (
                          <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-t-faint"><Package size={40} /></div>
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
                        <h3 className="text-t-primary font-medium text-sm mb-1 line-clamp-1">{p.name}</h3>
                        {p.description && <p className="text-t-faint text-xs mb-3 line-clamp-2">{p.description}</p>}
                        <div className="flex items-center justify-end">
                          <button
                            onClick={() => addToCart(p)}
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
