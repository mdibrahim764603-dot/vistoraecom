'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductImageZoom from '@/components/ProductImageZoom';
import { useCart } from '@/lib/store/cart';
import { trackMetaEvent } from '@/lib/meta-tracking';
import type { Product } from '@/components/ProductsSection';
import {
  ShoppingBag, Heart, Star, Check, ChevronLeft, ChevronRight,
  Shield, Truck, Wrench, RefreshCw, ArrowRight, Minus, Plus,
  MessageCircle, Phone, Package, Gift, Award, Zap, Clock,
  X, Send, User,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Shield, Truck, Wrench, RefreshCw, Star, Check, Package, Gift, Award, Zap, Clock, Heart,
};

const PLACEHOLDER: Record<string, Product> = {
  p1: { _id: 'p1', name: 'Rain Shower System Pro', description: 'The ultimate multi-function rainfall shower system engineered for a spa-level experience at home.', price: 45000, originalPrice: 58000, images: ['https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=900&q=85'], category: 'Showers', badge: 'Bestseller', featured: true, newArrival: false },
  p2: { _id: 'p2', name: 'Freestanding Bathtub', description: 'A sculptural centerpiece for your bathroom.', price: 120000, images: ['https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=85'], category: 'Bathware', badge: 'Luxury', featured: true, newArrival: true },
  p3: { _id: 'p3', name: 'Wall-Mount Faucet Set', description: 'Swiss-precision engineering meets brushed gold aesthetics.', price: 28000, originalPrice: 35000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=900&q=85'], category: 'Faucets', featured: false, newArrival: true },
};

const DEFAULT_FEATURES = [
  { icon: 'Shield', label: '5-Year Warranty' },
  { icon: 'Truck', label: 'Free Delivery' },
  { icon: 'Wrench', label: 'Free Installation' },
  { icon: 'RefreshCw', label: '30-Day Returns' },
];

interface ExtProduct extends Product {
  subcategory?: string;
  descriptionDetail?: string;
  descriptionImage?: string;
  offers?: { icon: string; label: string }[];
}

interface FooterConfig { whatsappNumber: string; callNumber: string; }

interface ReviewItem {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewData {
  reviews: ReviewItem[];
  avg: number;
  count: number;
  breakdown: Record<number, number>;
}

/* ── Stars display ── */
function StarRow({ rating, size = 14, interactive = false, onChange }: {
  rating: number; size?: number; interactive?: boolean; onChange?: (r: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map(s => {
        const filled = interactive ? (hovered || rating) >= s : rating >= s;
        const half   = !interactive && !filled && rating >= s - 0.5;
        return (
          <span
            key={s}
            className={interactive ? 'cursor-pointer' : ''}
            onMouseEnter={() => interactive && setHovered(s)}
            onMouseLeave={() => interactive && setHovered(0)}
            onClick={() => interactive && onChange?.(s)}
          >
            <Star
              size={size}
              className={
                filled ? 'text-[#c9a96e] fill-[#c9a96e]'
                : half  ? 'text-[#c9a96e] fill-[#c9a96e]/40'
                : 'text-t-faint'
              }
            />
          </span>
        );
      })}
    </div>
  );
}

/* ── Review Modal ── */
function ReviewModal({
  productId,
  data,
  onClose,
  onSubmitted,
}: {
  productId: string;
  data: ReviewData;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const [tab, setTab] = useState<'reviews' | 'write'>('reviews');
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async () => {
    setError('');
    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (rating === 0) { setError('Please select a rating.'); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/reviews/${productId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: name.trim(), rating, comment }),
      });
      const d = await res.json();
      if (d.success) {
        setSuccess(true);
        setName(''); setRating(0); setComment('');
        onSubmitted();
        setTimeout(() => { setSuccess(false); setTab('reviews'); }, 1500);
      } else {
        setError(d.message || 'Failed to submit.');
      }
    } catch { setError('Network error. Try again.'); }
    setSubmitting(false);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 bg-black/75 flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={e => { if (e.target === backdropRef.current) onClose(); }}
    >
      <div className="bg-t-elevated border border-t-border rounded-t-3xl md:rounded-2xl w-full md:max-w-2xl max-h-[92vh] flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-t-border flex-shrink-0">
          <h2 className="text-t-primary font-semibold text-lg">Ratings &amp; Reviews</h2>
          <button onClick={onClose} className="p-1.5 rounded-xl text-t-muted hover:text-t-primary hover:bg-t-card transition-all">
            <X size={18} />
          </button>
        </div>

        {/* Overall summary */}
        {data.count > 0 && (
          <div className="px-6 py-5 border-b border-t-border bg-t-card/50 flex-shrink-0">
            <div className="flex items-center gap-8">
              {/* Big score */}
              <div className="text-center flex-shrink-0">
                <p className="text-5xl font-bold gold-text leading-none">{data.avg.toFixed(1)}</p>
                <StarRow rating={data.avg} size={16} />
                <p className="text-t-faint text-xs mt-1">{data.count} review{data.count !== 1 ? 's' : ''}</p>
              </div>
              {/* Breakdown bars */}
              <div className="flex-1 space-y-1.5">
                {[5, 4, 3, 2, 1].map(n => {
                  const cnt = data.breakdown[n] || 0;
                  const pct = data.count ? Math.round((cnt / data.count) * 100) : 0;
                  return (
                    <div key={n} className="flex items-center gap-2">
                      <span className="text-xs text-t-faint w-3 text-right">{n}</span>
                      <Star size={10} className="text-[#c9a96e] fill-[#c9a96e] flex-shrink-0" />
                      <div className="flex-1 h-1.5 bg-t-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#c9a96e] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-t-faint w-6 text-right">{cnt}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-t-border flex-shrink-0">
          {(['reviews', 'write'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === t
                  ? 'text-[#c9a96e] border-b-2 border-[#c9a96e]'
                  : 'text-t-muted hover:text-t-secondary'
              }`}
            >
              {t === 'reviews' ? `All Reviews (${data.count})` : 'Write a Review'}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5">

          {tab === 'reviews' && (
            data.count === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-t-faint gap-3">
                <Star size={40} className="text-t-border" />
                <p className="text-sm">No reviews yet. Be the first!</p>
                <button
                  onClick={() => setTab('write')}
                  className="mt-1 text-[#c9a96e] text-sm hover:underline"
                >
                  Write a Review →
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {data.reviews.map(r => (
                  <div key={r._id} className="bg-t-card border border-t-border rounded-xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#c9a96e]/15 border border-[#c9a96e]/20 flex items-center justify-center flex-shrink-0">
                          <User size={14} className="text-[#c9a96e]" />
                        </div>
                        <div>
                          <p className="text-t-primary text-sm font-medium">{r.userName}</p>
                          <p className="text-t-faint text-[11px]">{formatDate(r.createdAt)}</p>
                        </div>
                      </div>
                      <StarRow rating={r.rating} size={13} />
                    </div>
                    {r.comment && (
                      <p className="text-t-secondary text-sm leading-relaxed pl-[42px]">{r.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'write' && (
            <div className="space-y-5 max-w-md mx-auto">
              {success && (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 text-sm">
                  <Check size={15} /> Review submitted! Thank you.
                </div>
              )}

              {/* Star picker */}
              <div>
                <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-2">
                  Your Rating *
                </label>
                <div className="flex items-center gap-1">
                  <StarRow rating={rating} size={28} interactive onChange={setRating} />
                  {rating > 0 && (
                    <span className="text-[#c9a96e] text-sm font-medium ml-2">
                      {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-1.5">
                  Your Name *
                </label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-1.5">
                  Review <span className="text-t-faint font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Share your experience with this product…"
                  className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 transition-colors resize-none"
                />
              </div>

              {error && (
                <p className="text-red-400 text-sm">{error}</p>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full btn-gold flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold disabled:opacity-60"
              >
                <Send size={14} />
                {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main Page
══════════════════════════════════════════ */
export default function ProductDetail() {
  const params = useParams();
  const id = params?.id as string;
  const [product, setProduct] = useState<ExtProduct | null>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [related, setRelated] = useState<Product[]>([]);
  const [contact, setContact] = useState<FooterConfig>({ whatsappNumber: '', callNumber: '' });
  const [reviewData, setReviewData] = useState<ReviewData>({ reviews: [], avg: 0, count: 0, breakdown: { 5:0,4:0,3:0,2:0,1:0 } });
  const [showReviews, setShowReviews] = useState(false);
  const { addItem } = useCart();

  const loadReviews = () => {
    if (!/^[a-f\d]{24}$/i.test(id)) return;
    fetch(`/api/reviews/${id}`)
      .then(r => r.json())
      .then(d => { if (d.success) setReviewData(d.data); })
      .catch(() => {});
  };

  useEffect(() => {
    setImgIdx(0);
    fetch(`/api/products/${id}`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) setProduct(d.data);
        else setProduct(PLACEHOLDER[id] ?? Object.values(PLACEHOLDER)[0]);
      })
      .catch(() => setProduct(PLACEHOLDER[id] ?? Object.values(PLACEHOLDER)[0]));

    fetch('/api/products').then(r => r.json()).then(d => {
      const all: Product[] = d.success && d.data?.length ? d.data : Object.values(PLACEHOLDER);
      setRelated(all.filter(p => p._id !== id).slice(0, 4));
    }).catch(() => setRelated(Object.values(PLACEHOLDER).filter(p => p._id !== id).slice(0, 4)));

    fetch('/api/footer')
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setContact({ whatsappNumber: d.data.whatsappNumber, callNumber: d.data.callNumber }); })
      .catch(() => {});

    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!product) return;
    trackMetaEvent('ViewContent', {
      content_ids: [product._id],
      content_type: 'product',
      value: product.price,
      currency: 'BDT',
    });
  }, [product?._id]);

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < qty; i++) {
      addItem({ _id: product._id, name: product.name, price: product.price, image: product.images?.[0] || '', category: product.category });
    }
    trackMetaEvent('AddToCart', {
      content_ids: [product._id],
      content_type: 'product',
      value: product.price * qty,
      currency: 'BDT',
      num_items: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-t-bg">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=85'];
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  const isCommode = /commode|commod|water\s*closet|toilet|\bwc\b|sqat|squat/i.test(
    `${product.category || ''} ${product.subcategory || ''} ${product.name || ''}`
  );
  const isUndercounterBasin = /under\s*-?\s*counter/i.test(
    `${product.category || ''} ${product.subcategory || ''} ${product.name || ''} ${product.description || ''}`
  );

  const whatsappHref = contact.whatsappNumber
    ? `https://wa.me/${contact.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi, I'm interested in: ${product.name}`)}`
    : undefined;
  const callHref = contact.callNumber ? `tel:${contact.callNumber}` : undefined;

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Review Modal */}
      {showReviews && (
        <ReviewModal
          productId={id}
          data={reviewData}
          onClose={() => setShowReviews(false)}
          onSubmitted={loadReviews}
        />
      )}

      <div className="border-b border-t-border py-3">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-2 text-xs text-t-faint">
          <Link href="/" className="hover:text-[#c9a96e] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#c9a96e] transition-colors">Products</Link>
          <span>/</span>
          <span className="text-t-secondary">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-14 items-start ${isCommode || isUndercounterBasin ? '' : 'lg:items-stretch'}`}>

          {/* Images */}
          <div className="flex flex-col">
            <ProductImageZoom
              src={images[imgIdx]}
              alt={product.name}
              zoomScale={2}
              objectFit={isUndercounterBasin ? 'contain' : 'cover'}
              fallbackSrc="https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=85"
              className={
                isUndercounterBasin
                  ? 'relative rounded-2xl bg-white mb-3 group w-full aspect-[5/4]'
                  : isCommode
                    ? 'relative rounded-2xl bg-t-card mb-3 group w-full aspect-[4/5]'
                    : 'relative rounded-2xl bg-t-card mb-3 group flex-1 min-h-[420px]'
              }
            >
              {product.badge && (
                <span className="absolute top-4 left-4 z-10 pointer-events-none bg-[#c9a96e] text-black text-[10px] font-bold px-3 py-1 tracking-widest uppercase">
                  {product.badge}
                </span>
              )}
              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((imgIdx - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer w-9 h-9 glass rounded-full flex items-center justify-center text-white/50 hover:text-white opacity-0 group-hover:opacity-100 transition-all">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => setImgIdx((imgIdx + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer w-9 h-9 glass rounded-full flex items-center justify-center text-white/50 hover:text-white opacity-0 group-hover:opacity-100 transition-all">
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </ProductImageZoom>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`rounded-xl overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-[#c9a96e]' : 'border-transparent opacity-50 hover:opacity-80'}`}>
                    <img src={img} alt="" className="w-20 h-16 object-cover"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=200&q=60'; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <p className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase mb-2">{product.category}</p>
            <h1 className="text-t-primary text-3xl md:text-4xl font-light leading-tight mb-4">{product.name}</h1>

            {/* ── Rating row (clickable) ── */}
            <button
              onClick={() => setShowReviews(true)}
              className="flex items-center gap-2.5 mb-5 group/rating"
            >
              <div className="flex">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star
                    key={s}
                    size={15}
                    className={
                      reviewData.count === 0
                        ? 'text-t-faint'
                        : reviewData.avg >= s
                          ? 'text-[#c9a96e] fill-[#c9a96e]'
                          : reviewData.avg >= s - 0.5
                            ? 'text-[#c9a96e] fill-[#c9a96e]/40'
                            : 'text-t-faint'
                    }
                  />
                ))}
              </div>
              {reviewData.count > 0 ? (
                <span className="text-t-faint text-sm group-hover/rating:text-[#c9a96e] transition-colors">
                  {reviewData.avg.toFixed(1)} ({reviewData.count} review{reviewData.count !== 1 ? 's' : ''})
                </span>
              ) : (
                <span className="text-t-faint text-sm group-hover/rating:text-[#c9a96e] transition-colors">
                  No reviews yet — be the first
                </span>
              )}
              <span className="text-[#c9a96e]/60 text-xs group-hover/rating:text-[#c9a96e] transition-colors">↗</span>
            </button>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold gold-text">৳{(Number(product.price) || 0).toLocaleString()}</span>
              {product.originalPrice && (
                <>
                  <span className="text-t-faint text-lg line-through">৳{product.originalPrice.toLocaleString()}</span>
                  <span className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded">{discount}% OFF</span>
                </>
              )}
            </div>

            <p className="text-t-secondary leading-relaxed mb-8">{product.description}</p>

            {/* Qty + Buy + Cart */}
            <div className="mb-3 space-y-3 md:space-y-0 md:flex md:items-center md:gap-3">
              {/* Qty stepper + Heart (mobile: same row) */}
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-t-border rounded-xl overflow-hidden">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-11 flex items-center justify-center text-t-muted hover:text-t-primary hover:bg-t-card transition-colors">
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-t-primary text-sm">{qty}</span>
                  <button onClick={() => setQty(q => q + 1)} className="w-10 h-11 flex items-center justify-center text-t-muted hover:text-t-primary hover:bg-t-card transition-colors">
                    <Plus size={14} />
                  </button>
                </div>
                {/* Heart — mobile only (right side of qty row) */}
                <div className="flex-1 md:hidden" />
                <button className="md:hidden w-11 h-11 glass rounded-xl flex items-center justify-center text-t-muted hover:text-[#c9a96e] transition-colors flex-shrink-0">
                  <Heart size={16} />
                </button>
              </div>

              {/* Buy Now + Add to Cart — full-width on mobile, flex-1 on desktop */}
              <button
                onClick={() => { handleAddToCart(); window.location.href = '/cart'; }}
                className="w-full md:flex-1 btn-gold flex items-center justify-center gap-2 py-3 rounded-xl text-sm whitespace-nowrap"
              >
                Buy Now <ArrowRight size={14} />
              </button>
              <button onClick={handleAddToCart}
                className={`w-full md:flex-1 btn-outline flex items-center justify-center gap-2 py-3 rounded-xl text-sm whitespace-nowrap ${added ? 'opacity-90' : ''}`}>
                {added ? <><Check size={16} /> Added</> : <><ShoppingBag size={16} /> Add to Cart</>}
              </button>

              {/* Heart — desktop only */}
              <button className="hidden md:flex w-11 h-11 glass rounded-xl items-center justify-center text-t-muted hover:text-[#c9a96e] transition-colors flex-shrink-0">
                <Heart size={16} />
              </button>
            </div>

            {/* WhatsApp & Call */}
            <div className="flex gap-3 mb-6">
              {whatsappHref ? (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 hover:border-green-500/30 transition-all duration-300">
                  <MessageCircle size={15} /> WhatsApp
                </a>
              ) : (
                <div className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium bg-t-card text-t-faint border border-t-border cursor-not-allowed opacity-50">
                  <MessageCircle size={15} /> WhatsApp
                </div>
              )}
              {callHref ? (
                <a href={callHref}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 hover:border-blue-500/30 transition-all duration-300">
                  <Phone size={15} /> Call Now
                </a>
              ) : (
                <div className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium bg-t-card text-t-faint border border-t-border cursor-not-allowed opacity-50">
                  <Phone size={15} /> Call Now
                </div>
              )}
            </div>

            {/* Features / Offers */}
            {(() => {
              const features = (product.offers && product.offers.length > 0)
                ? product.offers
                : DEFAULT_FEATURES;
              return (
                <div className="grid grid-cols-2 gap-3">
                  {features.map(({ icon, label }, i) => {
                    const Icon = ICON_MAP[icon] ?? Shield;
                    return (
                      <div key={i} className="flex items-center gap-3 bg-t-card rounded-xl p-3">
                        <Icon size={15} className="text-[#c9a96e] flex-shrink-0" />
                        <span className="text-t-secondary text-xs">{label}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Description Detail */}
        {(product.descriptionDetail || product.descriptionImage) && (
          <div className="mt-20 border-t border-t-border pt-16">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-8 h-px bg-[#c9a96e]" />
              <h2 className="text-t-primary text-2xl font-light">Product <span className="gold-text font-bold">Details</span></h2>
            </div>
            <div className={`grid gap-12 items-center ${product.descriptionImage ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-3xl'}`}>
              {product.descriptionDetail && (
                <div className="prose prose-sm max-w-none">
                  <p className="text-t-secondary leading-relaxed whitespace-pre-line text-base">
                    {product.descriptionDetail}
                  </p>
                </div>
              )}
              {product.descriptionImage && (
                <div className="rounded-2xl overflow-hidden">
                  <img
                    src={product.descriptionImage}
                    alt={`${product.name} details`}
                    className="w-full h-auto object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Reviews preview strip ── */}
        <div className="mt-20 border-t border-t-border pt-16">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-px bg-[#c9a96e]" />
              <h2 className="text-t-primary text-2xl font-light">
                Customer <span className="gold-text font-bold">Reviews</span>
              </h2>
            </div>
            <button
              onClick={() => setShowReviews(true)}
              className="text-[#c9a96e] text-sm hover:underline flex items-center gap-1"
            >
              {reviewData.count > 0 ? 'See all reviews' : 'Write a Review'} →
            </button>
          </div>

          {reviewData.count === 0 ? (
            <div className="text-center py-12 border border-dashed border-t-border rounded-2xl">
              <Star size={36} className="mx-auto text-t-border mb-3" />
              <p className="text-t-faint text-sm mb-4">No reviews yet for this product.</p>
              <button
                onClick={() => setShowReviews(true)}
                className="btn-gold px-6 py-2.5 rounded-xl text-sm"
              >
                Write the First Review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviewData.reviews.slice(0, 3).map(r => (
                <div key={r._id} className="bg-t-card border border-t-border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#c9a96e]/15 border border-[#c9a96e]/20 flex items-center justify-center">
                        <User size={14} className="text-[#c9a96e]" />
                      </div>
                      <div>
                        <p className="text-t-primary text-sm font-medium">{r.userName}</p>
                        <p className="text-t-faint text-[11px]">
                          {new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <StarRow rating={r.rating} size={12} />
                  </div>
                  {r.comment && (
                    <p className="text-t-secondary text-sm leading-relaxed line-clamp-3">{r.comment}</p>
                  )}
                </div>
              ))}
              {reviewData.count > 3 && (
                <button
                  onClick={() => setShowReviews(true)}
                  className="border border-dashed border-t-border rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-t-faint hover:text-[#c9a96e] hover:border-[#c9a96e]/30 transition-all"
                >
                  <span className="text-2xl font-bold">+{reviewData.count - 3}</span>
                  <span className="text-xs">more reviews</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-px bg-[#c9a96e]" />
              <h2 className="text-t-primary text-2xl font-light">You May Also <span className="gold-text font-bold">Like</span></h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(p => (
                <Link key={p._id} href={`/products/${p._id}`} className="group bg-t-card rounded-xl overflow-hidden hover:ring-1 hover:ring-[#c9a96e]/20 transition-all">
                  <div className="h-44 overflow-hidden">
                    <img src={p.images?.[0] || ''} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'; }} />
                  </div>
                  <div className="p-3">
                    <p className="text-t-secondary text-xs mb-0.5">{p.category}</p>
                    <p className="text-t-primary text-sm font-medium line-clamp-1">{p.name}</p>
                    <p className="text-[#c9a96e] font-bold text-sm mt-1">৳{(Number(p.price) || 0).toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
