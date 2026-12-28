'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Card3D from './Card3D';
import { Star, ArrowRight } from 'lucide-react';

export interface Product {
  _id: string; name: string; description: string; price: number;
  originalPrice?: number; images: string[]; category: string;
  badge?: string; featured: boolean; newArrival: boolean;
}

const PLACEHOLDER: Product[] = [
  { _id: 'p1', name: 'Rain Shower System Pro', description: 'Multi-function rainfall experience', price: 45000, originalPrice: 58000, images: ['https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80'], category: 'Showers', badge: 'Bestseller', featured: true, newArrival: false },
  { _id: 'p2', name: 'Freestanding Bathtub', description: 'Acrylic oval soaking tub', price: 120000, images: ['https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'], category: 'Bathware', badge: 'Luxury', featured: true, newArrival: true },
  { _id: 'p3', name: 'Wall-Mount Faucet Set', description: 'Brushed gold finish, brass body', price: 28000, originalPrice: 35000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'], category: 'Faucets', featured: false, newArrival: true },
  { _id: 'p4', name: 'Marble Effect Floor Tile', description: 'Porcelain 60x60cm premium tile', price: 3500, images: ['https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=600&q=80'], category: 'Tiles', badge: 'New', featured: true, newArrival: true },
  { _id: 'p5', name: 'Smart Toilet Seat', description: 'Bidet, heated, auto-clean', price: 55000, images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80'], category: 'Sanitaryware', badge: 'Smart', featured: true, newArrival: false },
  { _id: 'p6', name: 'Kitchen Sink Double Bowl', description: 'Undermount stainless steel', price: 18000, originalPrice: 22000, images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80'], category: 'Kitchenware', featured: false, newArrival: true },
  { _id: 'p7', name: 'Glass Shower Enclosure', description: '10mm tempered glass, frameless', price: 75000, images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80'], category: 'Showers', badge: 'Premium', featured: true, newArrival: false },
  { _id: 'p8', name: 'Towel Warming Rail', description: 'Electric, chrome finish', price: 12000, originalPrice: 15000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'], category: 'Bathware', featured: false, newArrival: true },
];

interface Props { filter?: 'featured' | 'newArrival'; title: string; subtitle: string; }

function ProductCard({
  product,
  className,
  isDuplicate = false,
}: {
  product: Product;
  className: string;
  isDuplicate?: boolean;
}) {
  return (
    <Link
      href={`/products/${product._id}`}
      className={className}
      aria-hidden={isDuplicate || undefined}
      tabIndex={isDuplicate ? -1 : undefined}
    >
      <Card3D intensity={6} className="group h-full bg-t-card rounded-2xl overflow-hidden cursor-pointer">
        <div className="relative h-60 img-zoom overflow-hidden">
          <img
            src={product.images?.[0] || 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'; }}
          />
          {product.badge && (
            <span className="absolute top-3 left-3 bg-[#c9a96e] text-black text-[10px] font-bold px-2 py-1 tracking-widest uppercase">
              {product.badge}
            </span>
          )}
        </div>

        <div className="p-4">
          <p className="text-[#c9a96e]/70 text-[10px] tracking-widest uppercase mb-1">{product.category}</p>
          <h3 className="text-t-primary font-medium text-sm mb-1 leading-tight">{product.name}</h3>
          <p className="text-t-muted text-xs mb-3 line-clamp-1">{product.description}</p>
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map(s => (
              <Star key={s} size={10} className={s <= 4 ? 'text-[#c9a96e] fill-[#c9a96e]' : 'text-t-faint'} />
            ))}
            <span className="text-t-faint text-[10px] ml-1">(24)</span>
          </div>
        </div>
      </Card3D>
    </Link>
  );
}

export default function ProductsSection({ filter, title, subtitle }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const visibleProducts = products.slice(0, 8);

  useEffect(() => {
    const url = filter ? `/api/products?${filter}=true` : '/api/products';
    fetch(url).then(r => r.json()).then(d => {
      if (d.success && d.data?.length) setProducts(d.data);
      else setProducts(getFallback());
    }).catch(() => setProducts(getFallback()));
  }, [filter]);

  const getFallback = () =>
    filter === 'featured' ? PLACEHOLDER.filter(p => p.featured)
    : filter === 'newArrival' ? PLACEHOLDER.filter(p => p.newArrival)
    : PLACEHOLDER;

  return (
    <section className="py-24 bg-t-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <div className="reveal flex items-center gap-3 mb-3">
              <div className="w-8 h-px bg-[#c9a96e]" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">{subtitle}</span>
            </div>
            <h2 className="reveal from-left text-4xl md:text-5xl font-light text-t-primary">
              {title.split(' ').slice(0, -1).join(' ')}{' '}
              <span className="gold-text font-bold">{title.split(' ').slice(-1)}</span>
            </h2>
          </div>
          <Link href="/products" className="reveal from-right btn-outline flex items-center gap-2 self-start md:self-auto">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {filter === 'featured' && visibleProducts.length > 0 && (
          <div className="featured-marquee-viewport sm:hidden -mx-6 px-6" aria-label="Featured products">
            <div className="featured-marquee-track">
              {[false, true].map(isDuplicate => (
                <div
                  key={isDuplicate ? 'duplicate' : 'original'}
                  className="featured-marquee-group"
                  aria-hidden={isDuplicate || undefined}
                >
                  {visibleProducts.map(product => (
                    <ProductCard
                      key={`${isDuplicate ? 'duplicate-' : ''}${product._id}`}
                      product={product}
                      className="featured-marquee-card block"
                      isDuplicate={isDuplicate}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`${filter === 'featured' ? 'hidden sm:grid' : 'grid'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5`}>
          {visibleProducts.map((product, i) => (
            <div key={product._id} className={`reveal delay-${Math.min(i * 100, 400)}`}>
              <ProductCard product={product} className="block h-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
