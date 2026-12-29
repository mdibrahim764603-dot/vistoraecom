'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductDetailView from '@/components/ProductDetailView';
import { useCart } from '@/lib/store/cart';
import { trackMetaEvent } from '@/lib/meta-tracking';
import { getNormalizedGallerySlots, getProductDisplayTitle, type ProductRecord } from '@/lib/product-system';
import { Star, Check, X, Send, User } from 'lucide-react';

interface FooterConfig {
  whatsappNumber: string;
  callNumber: string;
}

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

function StarRow({
  rating,
  size = 14,
  interactive = false,
  onChange,
}: {
  rating: number;
  size?: number;
  interactive?: boolean;
  onChange?: (r: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((s) => {
        const filled = interactive ? (hovered || rating) >= s : rating >= s;
        const half = !interactive && !filled && rating >= s - 0.5;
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
                filled
                  ? 'text-[#c9a96e] fill-[#c9a96e]'
                  : half
                    ? 'text-[#c9a96e] fill-[#c9a96e]/40'
                    : 'text-t-faint'
              }
            />
          </span>
        );
      })}
    </div>
  );
}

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
        setName('');
        setRating(0);
        setComment('');
        onSubmitted();
        setTimeout(() => { setSuccess(false); setTab('reviews'); }, 1500);
      } else {
        setError(d.message || 'Failed to submit.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div
      ref={backdropRef}
      onClick={(e) => { if (e.target === backdropRef.current) onClose(); }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-t-elevated border border-t-border rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-t-border shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-t-primary font-semibold text-base">Customer Reviews</h2>
            {data.count > 0 && (
              <span className="text-xs bg-[#c9a96e]/15 text-[#c9a96e] border border-[#c9a96e]/20 px-2.5 py-0.5 rounded-full">
                {data.avg.toFixed(1)} ★ ({data.count})
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-t-muted hover:text-t-primary transition-colors p-1">
            <X size={18} />
          </button>
        </div>

        <div className="flex border-b border-t-border px-6 shrink-0">
          {(['reviews', 'write'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                tab === t ? 'border-[#c9a96e] text-[#c9a96e]' : 'border-transparent text-t-muted hover:text-t-primary'
              }`}
            >
              {t === 'reviews' ? `All Reviews (${data.count})` : 'Write a Review'}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'reviews' ? (
            <div className="space-y-6">
              {data.count > 0 && (
                <div className="bg-t-card border border-t-border rounded-xl p-5 flex flex-col sm:flex-row gap-6 items-center">
                  <div className="text-center shrink-0">
                    <p className="text-5xl font-bold gold-text">{data.avg.toFixed(1)}</p>
                    <StarRow rating={data.avg} size={16} />
                    <p className="text-t-faint text-xs mt-1">{data.count} review{data.count !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="flex-1 w-full space-y-1.5">
                    {[5, 4, 3, 2, 1].map((s) => {
                      const cnt = data.breakdown[s] || 0;
                      const pct = data.count ? Math.round((cnt / data.count) * 100) : 0;
                      return (
                        <div key={s} className="flex items-center gap-2 text-xs">
                          <span className="text-t-muted w-6 text-right">{s}★</span>
                          <div className="flex-1 h-1.5 bg-t-border rounded-full overflow-hidden">
                            <div className="h-full bg-[#c9a96e] rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-t-faint w-7">{cnt}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {data.reviews.length === 0 ? (
                <div className="text-center py-10 text-t-faint text-sm">
                  No reviews yet. Be the first to review!
                </div>
              ) : (
                <div className="space-y-3">
                  {data.reviews.map((r) => (
                    <div key={r._id} className="bg-t-card border border-t-border rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-t-primary text-sm font-medium">{r.userName}</span>
                        <StarRow rating={r.rating} size={12} />
                      </div>
                      {r.comment && <p className="text-t-secondary text-sm leading-relaxed">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5 max-w-md mx-auto">
              {success && (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 text-sm">
                  <Check size={15} /> Review submitted! Thank you.
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-2">
                  Your Rating *
                </label>
                <StarRow rating={rating} size={28} interactive onChange={setRating} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-1.5">
                  Your Name *
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-1.5">
                  Review (optional)
                </label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this product…"
                  className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 resize-none"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full btn-gold flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold disabled:opacity-60"
              >
                <Send size={14} /> {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const params = useParams();
  const id = params?.id as string;
  const [product, setProduct] = useState<ProductRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [added, setAdded] = useState(false);
  const [related, setRelated] = useState<ProductRecord[]>([]);
  const [contact, setContact] = useState<FooterConfig>({ whatsappNumber: '', callNumber: '' });
  const [reviewData, setReviewData] = useState<ReviewData>({
    reviews: [],
    avg: 0,
    count: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [showReviews, setShowReviews] = useState(false);
  const { addItem } = useCart();

  const loadReviews = (productId: string) => {
    if (!/^[a-f\d]{24}$/i.test(productId)) return;
    fetch(`/api/reviews/${productId}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setReviewData(d.data); })
      .catch(() => {});
  };

  useEffect(() => {
    setNotFound(false);
    setProduct(null);
    setRelated([]);

    fetch(`/api/products/${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          const loaded: ProductRecord = d.data;
          setProduct(loaded);
          loadReviews(loaded._id);

          // Load curated and/or automatic category-based related products
          const cfg = loaded.relatedConfig;
          if (cfg?.enabled === false) {
            setRelated([]);
          } else {
            const manualIds = (cfg?.productIds || []).filter((rid) => rid !== loaded._id);
            const promises: Promise<ProductRecord[]>[] = [];

            if (manualIds.length > 0) {
              promises.push(
                fetch(`/api/products?ids=${encodeURIComponent(manualIds.join(','))}`)
                  .then((r) => r.json())
                  .then((res) => {
                    const items: ProductRecord[] = res.success && Array.isArray(res.data) ? res.data : [];
                    return manualIds
                      .map((mid) => items.find((x) => x._id === mid))
                      .filter((x): x is ProductRecord => Boolean(x));
                  })
                  .catch(() => [])
              );
            } else {
              promises.push(Promise.resolve([]));
            }

            if (cfg?.autoRecommend !== false) {
              promises.push(
                fetch(`/api/products?category=${encodeURIComponent(loaded.category)}`)
                  .then((r) => r.json())
                  .then((res) => (res.success && Array.isArray(res.data) ? res.data : []))
                  .catch(() => [])
              );
            } else {
              promises.push(Promise.resolve([]));
            }

            Promise.all(promises).then(([manual, sameCat]) => {
              const seen = new Set<string>([loaded._id, ...manual.map((p) => p._id)]);
              const extras = sameCat.filter((p) => !seen.has(p._id));
              const merged = [...manual, ...extras].slice(0, 4);
              if (merged.length < 4 && cfg?.autoRecommend !== false) {
                fetch('/api/products')
                  .then((r) => r.json())
                  .then((allRes) => {
                    const all: ProductRecord[] = allRes.success && Array.isArray(allRes.data) ? allRes.data : [];
                    const used = new Set<string>([loaded._id, ...merged.map((p) => p._id)]);
                    const fill = all.filter((p) => !used.has(p._id));
                    setRelated([...merged, ...fill].slice(0, 4));
                  })
                  .catch(() => setRelated(merged));
              } else {
                setRelated(merged);
              }
            });
          }
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true));

    fetch('/api/footer')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          setContact({ whatsappNumber: d.data.whatsappNumber, callNumber: d.data.callNumber });
        }
      })
      .catch(() => {});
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

  const handleAddToCart = (qty: number) => {
    if (!product) return;
    const primaryImage =
      getNormalizedGallerySlots(product).find((s) => s.url)?.url || product.images?.[0] || '';
    for (let i = 0; i < qty; i++) {
      addItem({
        _id: product._id,
        name: getProductDisplayTitle(product),
        price: product.price,
        image: primaryImage,
        category: product.category,
      });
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

  const handleBuyNow = (qty: number) => {
    handleAddToCart(qty);
    window.location.href = '/cart';
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-t-bg">
        <Navbar />
        <div className="max-w-xl mx-auto px-6 py-28 text-center space-y-4">
          <h1 className="text-t-primary text-2xl font-light">Product Not Found</h1>
          <p className="text-t-muted text-sm">This product may have been removed or is not yet published.</p>
          <Link href="/products" className="inline-block btn-gold px-6 py-3 rounded-xl text-xs">
            Browse All Products
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {showReviews && (
        <ReviewModal
          productId={product._id}
          data={reviewData}
          onClose={() => setShowReviews(false)}
          onSubmitted={() => loadReviews(product._id)}
        />
      )}

      {/* Breadcrumb bar */}
      <div className="border-b border-t-border py-3">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center gap-2 text-xs text-t-faint">
          <Link href="/" className="hover:text-[#c9a96e] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#c9a96e] transition-colors">Products</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                href={`/category/${encodeURIComponent(product.category)}`}
                className="hover:text-[#c9a96e] transition-colors"
              >
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-t-secondary">{getProductDisplayTitle(product)}</span>
        </div>
      </div>

      <ProductDetailView
        product={product}
        related={related}
        contact={contact}
        reviewSummary={{ avg: reviewData.avg, count: reviewData.count }}
        onOpenReviews={() => setShowReviews(true)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        added={added}
      >
        {/* Customer Reviews Strip */}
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
              <button onClick={() => setShowReviews(true)} className="btn-gold px-6 py-2.5 rounded-xl text-sm">
                Write the First Review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviewData.reviews.slice(0, 3).map((r) => (
                <div key={r._id} className="bg-t-card border border-t-border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#c9a96e]/15 border border-[#c9a96e]/20 flex items-center justify-center">
                        <User size={14} className="text-[#c9a96e]" />
                      </div>
                      <div>
                        <p className="text-t-primary text-sm font-medium">{r.userName}</p>
                        <p className="text-t-faint text-[11px]">
                          {new Date(r.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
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
      </ProductDetailView>

      <Footer />
    </div>
  );
}
