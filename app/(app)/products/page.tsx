'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Star, ChevronDown, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '@/components/ProductsSection';
import { getProductDisplayTitle } from '@/lib/product-system';

function getPriceBounds(items: Product[]) {
  const prices = items
    .map(product => Number(product.price))
    .filter(price => Number.isFinite(price) && price >= 0);

  if (prices.length === 0) return { min: 0, max: 1, sliderMax: 1 };

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return { min, max, sliderMax: Math.max(max, min + 1) };
}

const PLACEHOLDER: Product[] = [
  { _id: 'p1', name: 'Rain Shower System Pro', description: 'Multi-function rainfall experience', price: 45000, originalPrice: 58000, images: ['https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80'], category: 'Showers', badge: 'Bestseller', featured: true, newArrival: false },
  { _id: 'p2', name: 'Freestanding Bathtub', description: 'Acrylic oval soaking tub', price: 120000, images: ['https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'], category: 'Bathware', badge: 'Luxury', featured: true, newArrival: true },
  { _id: 'p3', name: 'Wall-Mount Faucet Set', description: 'Brushed gold finish, brass body', price: 28000, originalPrice: 35000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'], category: 'Faucets', featured: false, newArrival: true },
  { _id: 'p5', name: 'Smart Toilet Seat', description: 'Bidet, heated, auto-clean', price: 55000, images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80'], category: 'Sanitaryware', badge: 'Smart', featured: true, newArrival: false },
  { _id: 'p6', name: 'Kitchen Sink Double Bowl', description: 'Undermount stainless steel', price: 18000, originalPrice: 22000, images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80'], category: 'Kitchenware', featured: false, newArrival: true },
  { _id: 'p8', name: 'Towel Warming Rail', description: 'Electric, chrome finish', price: 12000, originalPrice: 15000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'], category: 'Bathware', featured: false, newArrival: true },
  { _id: 'p9', name: 'Countertop Basin', description: 'Ceramic vessel sink, round', price: 8500, images: ['https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=600&q=80'], category: 'Sanitaryware', featured: false, newArrival: true },
  { _id: 'p10', name: 'Hexagon Mosaic Tiles', description: 'Porcelain hex, matte finish', price: 4200, originalPrice: 5000, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80'], category: 'Tiles', badge: 'Sale', featured: false, newArrival: false },
  { _id: 'p11', name: 'Brushed Gold Tap', description: 'Single lever mixer, PVD finish', price: 22000, images: ['https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=600&q=80'], category: 'Faucets', badge: 'Luxury', featured: true, newArrival: true },
  { _id: 'p12', name: 'Undermount Bathtub', description: 'Acrylic built-in soaking tub', price: 95000, images: ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80'], category: 'Bathware', featured: false, newArrival: false },
];

const CATEGORIES = ['All', 'Bathware', 'Kitchenware', 'Tiles', 'Sanitaryware', 'Showers', 'Faucets'];
const SORTS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
];

const DEFAULT_BANNER = 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1600&q=80';

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const isNewArrivalsOnly = searchParams.get('newArrival') === 'true';

  const [products, setProducts] = useState<Product[]>([]);
  const [banner, setBanner]     = useState(DEFAULT_BANNER);
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [priceLimits, setPriceLimits] = useState({ min: 0, max: 1, sliderMax: 1 });
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1 });

  useEffect(() => {
    const updateProducts = (items: Product[]) => {
      const limits = getPriceBounds(items);
      setProducts(items);
      setPriceLimits(limits);
      setPriceRange({ min: limits.min, max: limits.max });
    };

    const url = isNewArrivalsOnly ? '/api/products?newArrival=true' : '/api/products';
    fetch(url).then(r => r.json()).then(d => {
      if (isNewArrivalsOnly) {
        const items = d.success && Array.isArray(d.data) ? d.data.filter((p: Product) => p.newArrival === true) : [];
        updateProducts(items);
      } else {
        const items = d.success && Array.isArray(d.data) && d.data.length ? d.data : PLACEHOLDER;
        updateProducts(items);
      }
    }).catch(() => updateProducts(isNewArrivalsOnly ? [] : PLACEHOLDER));

    fetch('/api/admin/page-banners?page=products').then(r => r.json()).then(d => {
      const img = d.data?.[0]?.image;
      if (img) setBanner(img);
    }).catch(() => {});
  }, [isNewArrivalsOnly]);

  const rangeSpan = Math.max(1, priceLimits.sliderMax - priceLimits.min);
  const minThumbPosition = ((priceRange.min - priceLimits.min) / rangeSpan) * 100;
  const maxThumbPosition = ((priceRange.max - priceLimits.min) / rangeSpan) * 100;
  const rangeStep = Math.max(1, Math.floor(rangeSpan / 500));

  const filtered = products
    .filter(p => cat === 'All' || p.category === cat)
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.modelCode || '').toLowerCase().includes(search.toLowerCase()) || (p.sku || '').toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
    .filter(p => {
      const hasPrice = p.price !== undefined && p.price !== null && Number.isFinite(Number(p.price));
      if (!hasPrice) return priceRange.min <= priceLimits.min && priceRange.max >= priceLimits.max;
      const price = Number(p.price);
      return price >= priceRange.min && price <= priceRange.max;
    })
    .sort((a, b) =>
      sort === 'price_asc' ? (Number(a.price) || 0) - (Number(b.price) || 0)
      : sort === 'price_desc' ? (Number(b.price) || 0) - (Number(a.price) || 0)
      : 0
    );

  const resetPriceRange = () => setPriceRange({ min: priceLimits.min, max: priceLimits.max });
  const clearFilters = () => {
    setCat('All');
    setSearch('');
    resetPriceRange();
  };

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
        <motion.img
          src={banner}
          alt="Our Collection"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/65 to-black/50" />
        <div className="absolute inset-0 flex items-center justify-center flex-col text-center px-6">
          <h1
            aria-label={isNewArrivalsOnly ? 'New Arrivals' : 'Our Collection'}
            className="text-4xl sm:text-5xl md:text-6xl tracking-[0.06em] flex flex-wrap items-center justify-center gap-x-4"
          >
            <span className="inline-flex text-white font-light">
              {(isNewArrivalsOnly ? 'New' : 'Our').split('').map((ch, idx) => (
                <motion.span
                  key={`w1-${isNewArrivalsOnly}-${idx}`}
                  initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.055,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            <span className="inline-flex font-bold">
              {(isNewArrivalsOnly ? 'Arrivals' : 'Collection').split('').map((ch, idx) => (
                <motion.span
                  key={`w2-${isNewArrivalsOnly}-${idx}`}
                  initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.65,
                    delay: (idx + 4) * 0.055,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block collection-gold-shimmer"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          </h1>
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 h-[2px] w-28 sm:w-36 origin-center bg-gradient-to-r from-transparent via-[#c9a96e] to-transparent"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row gap-4 mb-8 items-start md:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-4 py-1.5 text-xs rounded-full border transition-all ${cat === c ? 'bg-[#c9a96e] border-[#c9a96e] text-black font-bold' : 'border-t-border text-t-muted hover:border-[#c9a96e]/40 hover:text-t-primary'}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="flex gap-3 items-center">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-t-faint" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
                className="bg-t-card border border-t-border text-t-primary text-xs pl-8 pr-4 py-2 rounded-lg outline-none focus:border-[#c9a96e]/50 w-44 placeholder-t-muted" />
            </div>
            <div className="relative">
              <select value={sort} onChange={e => setSort(e.target.value)}
                className="appearance-none bg-t-card border border-t-border text-t-secondary text-xs px-3 pr-7 py-2 rounded-lg outline-none focus:border-[#c9a96e]/50 cursor-pointer">
                {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-t-faint pointer-events-none" />
            </div>
          </div>
        </div>

        {products.length > 0 && (
          <section className="bg-t-card border border-t-border rounded-xl p-4 sm:p-5 mb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              <div className="flex items-center justify-between sm:block sm:w-40 sm:shrink-0">
                <div>
                  <h2 className="text-t-primary text-sm font-semibold">Price Range</h2>
                  <p className="text-t-faint text-[11px] mt-1">Filter products by price</p>
                </div>
                {(priceRange.min > priceLimits.min || priceRange.max < priceLimits.max) && (
                  <button
                    type="button"
                    onClick={resetPriceRange}
                    className="text-xs text-[#c9a96e] hover:underline sm:mt-2"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="relative h-8">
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
                <div className="flex justify-between text-xs text-t-secondary">
                  <span>৳{priceRange.min.toLocaleString()}</span>
                  <span>৳{priceRange.max.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:block sm:w-48 sm:shrink-0 sm:text-right">
                <span className="text-[10px] tracking-wider uppercase text-t-faint">All products</span>
                <span className="text-xs text-t-secondary sm:block sm:mt-1">
                  ৳{priceLimits.min.toLocaleString()} – ৳{priceLimits.max.toLocaleString()}
                </span>
              </div>
            </div>
          </section>
        )}

        <p className="text-t-faint text-xs mb-6">{filtered.length} products</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(p => (
            <Link key={p._id} href={`/products/${p._id}`} className="group bg-t-card rounded-2xl overflow-hidden hover:ring-1 hover:ring-[#c9a96e]/20 transition-all duration-300">
              <div className="relative w-full aspect-[4/5] bg-t-elevated overflow-hidden">
                <img src={p.images?.[0] || ''} alt={p.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'; }} />
                {p.badge && <span className="absolute top-3 left-3 bg-[#c9a96e] text-black text-[10px] font-bold px-2 py-1 tracking-widest uppercase">{p.badge}</span>}
              </div>
              <div className="p-4">
                <p className="text-[#c9a96e]/70 text-[10px] tracking-widest uppercase mb-1">{p.category}</p>
                <h3 className="text-t-primary font-medium text-sm mb-1">{getProductDisplayTitle(p)}</h3>
                <div className="flex items-center gap-1 mb-2">
                  {[1,2,3,4,5].map(s => <Star key={s} size={10} className={s<=4 ? 'text-[#c9a96e] fill-[#c9a96e]' : 'text-t-faint'} />)}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-24 text-t-faint">
            <p className="text-lg mb-2">No products found</p>
            <button onClick={clearFilters} className="text-[#c9a96e] text-sm hover:underline">Clear filters</button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default function ProductsPage() {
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
      <ProductsPageContent />
    </Suspense>
  );
}
