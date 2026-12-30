'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ProductImageZoom from '@/components/ProductImageZoom';
import {
  getNormalizedGallerySlots,
  getProductDisplayTitle,
  normalizeProductShowcase,
  optimizeImageUrl,
  type ProductRecord,
} from '@/lib/product-system';
import type { IShowcaseBanner, IShowcaseColumn } from '@/lib/models/Product';
import {
  ShoppingBag, Heart, Star, Check, ChevronLeft, ChevronRight,
  Shield, Truck, Wrench, RefreshCw, ArrowRight, Minus, Plus,
  MessageCircle, Phone, Package, Gift, Award, Zap, Clock,
  X, ZoomIn, ZoomOut, Sparkles, Droplets, Layers, Ruler,
  type LucideIcon,
} from 'lucide-react';

export const PRODUCT_ICON_MAP: Record<string, LucideIcon> = {
  Shield, Truck, Wrench, RefreshCw, Star, Check, Package, Gift,
  Award, Zap, Clock, Heart, Sparkles, Droplets, Layers, Ruler,
};

const DEFAULT_FEATURES = [
  { icon: 'Shield', label: '5-Year Warranty' },
  { icon: 'Truck', label: 'Free Delivery' },
  { icon: 'Wrench', label: 'Free Installation' },
  { icon: 'RefreshCw', label: '30-Day Returns' },
];

export interface ReviewSummary {
  avg: number;
  count: number;
}

interface ProductDetailViewProps {
  product: ProductRecord;
  related?: ProductRecord[];
  contact?: { whatsappNumber: string; callNumber: string };
  reviewSummary?: ReviewSummary;
  onOpenReviews?: () => void;
  onAddToCart?: (qty: number) => void;
  onBuyNow?: (qty: number) => void;
  added?: boolean;
  isPreview?: boolean;
  children?: React.ReactNode;
}

/* ── Fullscreen Gallery Lightbox (Keyboard, Mobile Swipe, Pinch & Tap Zoom) ── */
function FullscreenLightbox({
  images,
  initialIdx,
  onClose,
}: {
  images: { url: string; alt: string; isTechDrawing?: boolean }[];
  initialIdx: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(initialIdx);
  const [scale, setScale] = useState(1);
  const touchStartX = useRef<number | null>(null);
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartScale = useRef<number>(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        setScale(1);
        setIdx((i) => (i + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setScale(1);
        setIdx((i) => (i - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length, onClose]);

  const current = images[idx] || images[0];
  if (!current) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist.current = Math.hypot(dx, dy);
      pinchStartScale.current = scale;
      touchStartX.current = null;
    } else if (e.touches.length === 1 && scale === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDist.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const next = Math.min(3, Math.max(1, pinchStartScale.current * (dist / pinchStartDist.current)));
      setScale(next);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    pinchStartDist.current = null;
    if (touchStartX.current !== null && e.changedTouches.length === 1 && scale === 1 && images.length > 1) {
      const delta = e.changedTouches[0].clientX - touchStartX.current;
      if (delta > 50) setIdx((i) => (i - 1 + images.length) % images.length);
      else if (delta < -50) setIdx((i) => (i + 1) % images.length);
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span className="text-xs text-white/70 tracking-widest uppercase">
          {idx + 1} / {images.length} {current.isTechDrawing ? '· Technical Drawing' : ''}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(1, +(s - 0.5).toFixed(1)))}
            aria-label="Zoom out"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(3, +(s + 0.5).toFixed(1)))}
            aria-label="Zoom in"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen viewer"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#c9a96e] text-white hover:text-black flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div
        className="flex-1 relative flex items-center justify-center overflow-hidden p-4 sm:p-8 select-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onDoubleClick={() => setScale((s) => (s > 1 ? 1 : 2))}
      >
        <img
          src={optimizeImageUrl(current.url, { width: 2000 })}
          alt={current.alt}
          draggable={false}
          className="max-h-[78vh] max-w-full w-auto h-auto rounded-xl transition-transform duration-200"
          style={{ transform: `scale(${scale})` }}
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => { setScale(1); setIdx((i) => (i - 1 + images.length) % images.length); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 border border-white/15 text-white hover:text-[#c9a96e] flex items-center justify-center"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => { setScale(1); setIdx((i) => (i + 1) % images.length); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 border border-white/15 text-white hover:text-[#c9a96e] flex items-center justify-center"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="px-5 py-3 border-t border-white/10 flex justify-center gap-2 overflow-x-auto">
          {images.map((im, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setScale(1); setIdx(i); }}
              className={`h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                i === idx ? 'border-[#c9a96e]' : 'border-transparent opacity-50 hover:opacity-80'
              }`}
            >
              <img
                src={optimizeImageUrl(im.url, { width: 240 })}
                alt={im.alt}
                className="block h-full w-auto"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function isDarkHexColor(color?: string): boolean {
  if (!color) return false;
  const hex = color.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(hex)) return false;
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

/* ── Full-Width Cinematic Showcase Banner (Image 05 & Image 08) ── */
function ShowcaseBannerBlock({
  banner,
  fallbackAlt,
  hideCta = false,
  contrastSubtitle = false,
}: {
  banner: IShowcaseBanner;
  fallbackAlt: string;
  hideCta?: boolean;
  contrastSubtitle?: boolean;
}) {
  if (!banner?.enabled || !banner.image?.trim()) return null;

  const showCta = !hideCta && Boolean(banner.ctaEnabled && banner.ctaLabel?.trim() && banner.ctaUrl?.trim());
  const hasText =
    banner.showText !== false &&
    Boolean(
      banner.subtitle?.trim() ||
        banner.heading?.trim() ||
        banner.description?.trim() ||
        showCta
    );

  const alignClass =
    banner.textAlign === 'center'
      ? 'text-center items-center'
      : banner.textAlign === 'right'
        ? 'text-right items-end'
        : 'text-left items-start';

  const posMap: Record<string, string> = {
    left: 'md:justify-start md:items-center',
    center: 'md:justify-center md:items-center',
    right: 'md:justify-end md:items-center',
    'bottom-left': 'md:justify-start md:items-end',
    'bottom-center': 'md:justify-center md:items-end',
    'bottom-right': 'md:justify-end md:items-end',
  };
  const desktopPos = posMap[banner.textPosition || 'left'] || posMap.left;
  const mobileBelow = banner.mobileTextPosition === 'below';
  const overlayOpacity = Math.min(90, Math.max(0, banner.overlayOpacity ?? 55)) / 100;
  const usesDarkText = isDarkHexColor(banner.textColor);

  const renderTextBlock = (forDarkCard: boolean) => {
    if (!hasText) return null;
    const isLightSurface = !forDarkCard && usesDarkText;
    const resolvedTextColor = forDarkCard ? '#f5f5f0' : (banner.textColor || '#ffffff');

    return (
      <div
        className={`max-w-xl flex flex-col gap-3 ${alignClass}`}
        style={{ color: resolvedTextColor }}
      >
        {banner.subtitle?.trim() && (
          <span
            className={`text-xs font-semibold opacity-100 tracking-[0.28em] uppercase ${
              isLightSurface
                ? 'text-[#1A1A1A]'
                : contrastSubtitle
                  ? 'text-[#FFFFFF]'
                  : 'text-[#c9a96e]'
            }`}
          >
            {banner.subtitle}
          </span>
        )}
        {banner.heading?.trim() && (
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight">
            {banner.heading}
          </h2>
        )}
        {banner.description?.trim() && (
          <p className="text-sm sm:text-base opacity-85 leading-relaxed whitespace-pre-line">
            {banner.description}
          </p>
        )}
        {showCta && (
          <div className="pt-2">
            <Link
              href={banner.ctaUrl!}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#c9a96e] text-black text-xs font-bold tracking-widest uppercase hover:bg-[#e0c080] transition-colors"
            >
              <span>{banner.ctaLabel}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="mt-16">
      <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-t-card border border-t-border">
        <img
          src={optimizeImageUrl(banner.image, { width: 1920 })}
          alt={banner.alt?.trim() || banner.heading?.trim() || fallbackAlt}
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
        {banner.overlayEnabled !== false && hasText && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: `rgba(0,0,0,${overlayOpacity})` }}
          />
        )}
        {hasText && (
          <div
            className={`${mobileBelow ? 'hidden md:flex' : 'flex'} absolute inset-0 p-6 sm:p-10 md:p-14 ${
              banner.mobileTextPosition === 'overlay-center' ? 'items-center justify-center' : 'items-end justify-start'
            } ${desktopPos}`}
          >
            {renderTextBlock(false)}
          </div>
        )}
      </div>

      {hasText && mobileBelow && (
        <div className="md:hidden mt-5 bg-t-card border border-t-border rounded-2xl p-6">
          {renderTextBlock(true)}
        </div>
      )}
    </section>
  );
}

/* ── Square Showcase Column Card (Image 06 & Image 07) ── */
function ShowcaseColumnCard({ col, fallbackAlt }: { col: IShowcaseColumn; fallbackAlt: string }) {
  const points = (col.featurePoints || []).filter((p) => Boolean(p.text?.trim()));
  const hasText = Boolean(
    col.subtitle?.trim() || col.heading?.trim() || col.description?.trim() || points.length > 0
  );
  const alignClass =
    col.textAlign === 'center' ? 'text-center' : col.textAlign === 'right' ? 'text-right' : 'text-left';

  return (
    <div className="bg-t-card border border-t-border rounded-2xl overflow-hidden flex flex-col">
      <div className="relative aspect-square w-full overflow-hidden bg-t-elevated">
        <img
          src={optimizeImageUrl(col.image, { width: 1400 })}
          alt={col.alt?.trim() || col.heading?.trim() || fallbackAlt}
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
        {col.textPlacement === 'overlay' && hasText && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            <div className={`absolute bottom-0 inset-x-0 p-6 sm:p-8 ${alignClass}`}>
              {col.subtitle?.trim() && (
                <p className="text-[#c9a96e] text-xs font-semibold tracking-[0.25em] uppercase mb-1.5">
                  {col.subtitle}
                </p>
              )}
              {col.heading?.trim() && (
                <h3 className="text-white text-xl sm:text-2xl font-light mb-2">{col.heading}</h3>
              )}
              {col.description?.trim() && (
                <p className="text-white/80 text-sm leading-relaxed">{col.description}</p>
              )}
            </div>
          </>
        )}
      </div>

      {hasText && col.textPlacement !== 'overlay' && (
        <div className={`p-6 sm:p-8 space-y-3 flex-1 ${alignClass}`}>
          {col.subtitle?.trim() && (
            <p className="text-[#c9a96e] text-xs font-semibold tracking-[0.25em] uppercase">
              {col.subtitle}
            </p>
          )}
          {col.heading?.trim() && (
            <h3 className="text-t-primary text-xl sm:text-2xl font-light">{col.heading}</h3>
          )}
          {col.description?.trim() && (
            <p className="text-t-secondary text-sm leading-relaxed whitespace-pre-line">
              {col.description}
            </p>
          )}
          {points.length > 0 && (
            <ul className="pt-2 space-y-2">
              {points.map((pt) => {
                const IconComp = PRODUCT_ICON_MAP[pt.icon || 'Check'] || Check;
                return (
                  <li
                    key={pt.id}
                    className={`flex items-start gap-2.5 text-sm text-t-secondary ${
                      col.textAlign === 'center' ? 'justify-center' : col.textAlign === 'right' ? 'justify-end' : ''
                    }`}
                  >
                    <IconComp size={15} className="text-[#c9a96e] mt-0.5 shrink-0" />
                    <span>{pt.text}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProductDetailView({
  product,
  related = [],
  contact = { whatsappNumber: '', callNumber: '' },
  reviewSummary = { avg: 0, count: 0 },
  onOpenReviews,
  onAddToCart,
  onBuyNow,
  added = false,
  isPreview = false,
  children,
}: ProductDetailViewProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxStartIdx, setLightboxStartIdx] = useState(0);
  const mainSwipeStartX = useRef<number | null>(null);

  // Build active gallery items cleanly from normalized slots (no empty slots!)
  const rawSlots = getNormalizedGallerySlots(product);
  const galleryItems = rawSlots
    .filter((s) => Boolean(s.url?.trim()))
    .map((s) => ({
      slot: s.slot,
      url: s.url.trim(),
      alt: s.alt?.trim() || product.name,
      isTechDrawing: s.slot === 4,
    }));

  const safeIdx = imgIdx < galleryItems.length ? imgIdx : 0;
  const activeItem = galleryItems[safeIdx] || null;
  const dimensionIdx = galleryItems.findIndex((g) => g.slot === 4);

  const openLightboxAt = (index: number) => {
    setLightboxStartIdx(Math.max(0, Math.min(index, galleryItems.length - 1)));
    setLightboxOpen(true);
  };

  useEffect(() => {
    setImgIdx(0);
  }, [product._id]);

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  const enabledKeyFeatures = (product.keyFeatures || [])
    .filter((f) => f.enabled !== false && Boolean(f.title?.trim()))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const visibleSpecs = (product.specifications || [])
    .filter((s) => s.visible !== false && Boolean(s.name?.trim()) && Boolean(s.value?.trim()))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const sc = normalizeProductShowcase(product.showcase);
  const hasImg06 = sc.image06.enabled && Boolean(sc.image06.image?.trim());
  const hasImg07 = sc.image07.enabled && Boolean(sc.image07.image?.trim());
  const hasMiddleShowcase = hasImg06 || hasImg07;

  const showRelated = product.relatedConfig?.enabled !== false && related.length > 0;

  const displayTitle = getProductDisplayTitle(product);

  const whatsappHref = contact.whatsappNumber
    ? `https://wa.me/${contact.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi, I'm interested in: ${displayTitle}`)}`
    : undefined;
  const callHref = contact.callNumber ? `tel:${contact.callNumber}` : undefined;

  const colors = (product.colors || []).filter((c) => Boolean(c?.trim()));
  const finishes = (product.finishes || []).filter((f) => Boolean(f?.trim()));

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Fullscreen Lightbox */}
      {lightboxOpen && galleryItems.length > 0 && (
        <FullscreenLightbox
          images={galleryItems}
          initialIdx={lightboxStartIdx}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {/* ══ SECTION 01: Gallery + Core Product Information ══ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-14 items-start">
        {/* Left: Product Image Gallery (intrinsic natural aspect ratio, edge-to-edge) */}
        <div
          className="flex flex-col"
          onTouchStart={(e) => {
            if (e.touches.length === 1) mainSwipeStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (mainSwipeStartX.current === null || galleryItems.length <= 1) {
              mainSwipeStartX.current = null;
              return;
            }
            const dx = e.changedTouches[0].clientX - mainSwipeStartX.current;
            mainSwipeStartX.current = null;
            if (Math.abs(dx) > 45) {
              setImgIdx(
                dx < 0
                  ? (safeIdx + 1) % galleryItems.length
                  : (safeIdx - 1 + galleryItems.length) % galleryItems.length
              );
            }
          }}
        >
          {activeItem ? (
            <ProductImageZoom
              src={optimizeImageUrl(activeItem.url, { width: 1200 })}
              zoomSrc={optimizeImageUrl(activeItem.url, { width: 2000 })}
              alt={activeItem.alt}
              zoomScale={2}
              intrinsic
              priority
              onOpenFullscreen={() => openLightboxAt(safeIdx)}
              className="relative rounded-2xl mb-3 group w-full"
              imgClassName="rounded-2xl"
            >
              {product.badge && (
                <span className="absolute top-4 left-4 z-10 pointer-events-none bg-[#c9a96e] text-black text-[10px] font-bold px-3 py-1 tracking-widest uppercase">
                  {product.badge}
                </span>
              )}
              {activeItem.isTechDrawing && (
                <span className="absolute bottom-4 left-4 z-10 pointer-events-none bg-black/80 text-[#c9a96e] text-[10px] font-semibold px-3 py-1 rounded-full tracking-widest uppercase">
                  Technical Drawing
                </span>
              )}
              {galleryItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setImgIdx((safeIdx - 1 + galleryItems.length) % galleryItems.length)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer w-9 h-9 glass rounded-full flex items-center justify-center text-white/70 hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImgIdx((safeIdx + 1) % galleryItems.length)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer w-9 h-9 glass rounded-full flex items-center justify-center text-white/70 hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </ProductImageZoom>
          ) : (
            <div className="rounded-2xl bg-t-card border border-t-border aspect-[4/5] flex items-center justify-center text-t-faint mb-3">
              <Package size={48} className="opacity-30" />
            </div>
          )}

          {/* Thumbnails (natural aspect ratio, edge-to-edge) — hidden automatically if product has only 1 image */}
          {galleryItems.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {galleryItems.map((im, i) => (
                <button
                  key={`${im.slot}-${i}`}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  className={`relative h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    i === safeIdx
                      ? 'border-[#c9a96e] opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-95'
                  }`}
                >
                  <img
                    src={optimizeImageUrl(im.url, { width: 240 })}
                    alt={im.alt}
                    loading="lazy"
                    className="block h-full w-auto"
                  />
                  {im.isTechDrawing && (
                    <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[9px] text-[#c9a96e] text-center py-0.5 uppercase tracking-wider">
                      Spec
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Purchase Controls */}
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
            {product.brand?.trim() && (
              <span className="text-[#c9a96e] font-semibold tracking-[0.25em] uppercase">
                {product.brand}
              </span>
            )}
            {product.category && (
              <>
                {product.brand?.trim() && <span className="text-t-faint">·</span>}
                <span className="text-[#c9a96e] tracking-[0.25em] uppercase">{product.category}</span>
              </>
            )}
            {product.subcategory?.trim() && (
              <>
                <span className="text-t-faint">/</span>
                <span className="text-t-secondary uppercase tracking-wider">{product.subcategory}</span>
              </>
            )}
          </div>

          <h1 className="text-t-primary text-3xl md:text-4xl font-light leading-tight mb-2">
            {displayTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-t-muted mb-4">
            <span className={product.inStock !== false ? 'text-emerald-400' : 'text-red-400'}>
              {product.inStock !== false ? '● In Stock' : '● Out of Stock'}
            </span>
          </div>

          {/* Clickable Rating Row */}
          {onOpenReviews && (
            <button
              type="button"
              onClick={onOpenReviews}
              className="flex items-center gap-2.5 mb-5 group/rating"
            >
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={15}
                    className={
                      reviewSummary.count === 0
                        ? 'text-t-faint'
                        : reviewSummary.avg >= s
                          ? 'text-[#c9a96e] fill-[#c9a96e]'
                          : reviewSummary.avg >= s - 0.5
                            ? 'text-[#c9a96e] fill-[#c9a96e]/40'
                            : 'text-t-faint'
                    }
                  />
                ))}
              </div>
              {reviewSummary.count > 0 ? (
                <span className="text-t-faint text-sm group-hover/rating:text-[#c9a96e] transition-colors">
                  {reviewSummary.avg.toFixed(1)} ({reviewSummary.count} review{reviewSummary.count !== 1 ? 's' : ''})
                </span>
              ) : (
                <span className="text-t-faint text-sm group-hover/rating:text-[#c9a96e] transition-colors">
                  No reviews yet — be the first
                </span>
              )}
              <span className="text-[#c9a96e]/60 text-xs group-hover/rating:text-[#c9a96e] transition-colors">↗</span>
            </button>
          )}

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold gold-text">
              ৳{(Number(product.price) || 0).toLocaleString()}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-t-faint text-lg line-through">
                  ৳{Number(product.originalPrice).toLocaleString()}
                </span>
                <span className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          {product.description?.trim() && (
            <p className="text-t-secondary leading-relaxed mb-6">{product.description}</p>
          )}

          {/* Colors & Finishes (only shown if populated) */}
          {(colors.length > 0 || finishes.length > 0) && (
            <div className="flex flex-wrap gap-5 mb-6 pb-5 border-b border-t-border">
              {colors.length > 0 && (
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-t-faint block mb-2">
                    Available Colors
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c) => (
                      <span
                        key={c}
                        className="px-3 py-1 rounded-full text-xs bg-t-card border border-t-border text-t-secondary"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {finishes.length > 0 && (
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-t-faint block mb-2">
                    Surface Finish
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {finishes.map((f) => (
                      <span
                        key={f}
                        className="px-3 py-1 rounded-full text-xs bg-t-card border border-[#c9a96e]/25 text-[#c9a96e]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Dynamic Key Features */}
          {enabledKeyFeatures.length > 0 && (
            <div className="mb-7 bg-t-card/70 border border-t-border rounded-2xl p-5">
              <h2 className="text-[#c9a96e] text-xs font-semibold uppercase tracking-[0.22em] mb-3.5">
                Key Features
              </h2>
              <ul className="space-y-2.5">
                {enabledKeyFeatures.map((feat) => {
                  const IconComp = PRODUCT_ICON_MAP[feat.icon || 'Check'] || Check;
                  return (
                    <li key={feat.id} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-[#c9a96e]/10 border border-[#c9a96e]/20 flex items-center justify-center shrink-0 mt-0.5">
                        <IconComp size={13} className="text-[#c9a96e]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-t-primary text-sm font-medium leading-snug">{feat.title}</p>
                        {feat.description?.trim() && (
                          <p className="text-t-muted text-xs mt-0.5 leading-relaxed">{feat.description}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Qty + Buy + Cart */}
          <div className="mb-3 space-y-3 md:space-y-0 md:flex md:items-center md:gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-t-border rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 flex items-center justify-center text-t-muted hover:text-t-primary hover:bg-t-card transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center text-t-primary text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-11 flex items-center justify-center text-t-muted hover:text-t-primary hover:bg-t-card transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="flex-1 md:hidden" />
              <button
                type="button"
                className="md:hidden w-11 h-11 glass rounded-xl flex items-center justify-center text-t-muted hover:text-[#c9a96e] transition-colors flex-shrink-0"
              >
                <Heart size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => !isPreview && onBuyNow?.(qty)}
              className="w-full md:flex-1 btn-gold flex items-center justify-center gap-2 py-3 rounded-xl text-sm whitespace-nowrap"
            >
              Buy Now <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => !isPreview && onAddToCart?.(qty)}
              className={`w-full md:flex-1 btn-outline flex items-center justify-center gap-2 py-3 rounded-xl text-sm whitespace-nowrap ${added ? 'opacity-90' : ''}`}
            >
              {added ? <><Check size={16} /> Added</> : <><ShoppingBag size={16} /> Add to Cart</>}
            </button>

            <button
              type="button"
              className="hidden md:flex w-11 h-11 glass rounded-xl items-center justify-center text-t-muted hover:text-[#c9a96e] transition-colors flex-shrink-0"
            >
              <Heart size={16} />
            </button>
          </div>

          {/* WhatsApp + Call Now */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <a
              href={isPreview ? '#' : whatsappHref || '#'}
              target={whatsappHref && !isPreview ? '_blank' : undefined}
              rel="noopener noreferrer"
              onClick={(e) => { if (!whatsappHref || isPreview) e.preventDefault(); }}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366]/15 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/25 transition-all text-sm font-medium"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a
              href={isPreview ? '#' : callHref || '#'}
              onClick={(e) => { if (!callHref || isPreview) e.preventDefault(); }}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 transition-all text-sm font-medium"
            >
              <Phone size={16} /> Call Now
            </a>
          </div>

          {/* Product Offers / Service Badges */}
          <div className="grid grid-cols-2 gap-3">
            {(product.offers?.length ? product.offers : DEFAULT_FEATURES).map((feat, idx) => {
              const IconComp = PRODUCT_ICON_MAP[feat.icon] ?? Check;
              return (
                <div
                  key={`${feat.label}-${idx}`}
                  className="flex items-center gap-3 p-3 bg-t-card rounded-xl border border-t-border"
                >
                  <IconComp size={15} className="text-[#c9a96e] flex-shrink-0" />
                  <span className="text-t-secondary text-xs">{feat.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══ SECTION 02: Product Details & Balanced Technical Specifications ══ */}
      {(() => {
        const flushNote = product.detailNotes?.flush?.trim() || '';
        const finishNote = product.detailNotes?.finish?.trim() || '';
        const fitNote = product.detailNotes?.fit?.trim() || '';
        const hasNotes = Boolean(flushNote || finishNote);
        const hasFitPanel = Boolean(fitNote || (dimensionIdx >= 0 && visibleSpecs.length > 0));
        const hasDetailText = Boolean(product.descriptionDetail?.trim());

        // Pick a non-duplicate 4:5 portrait photo for the balanced left column when rich spec/note content exists:
        // prefer Slot 02 (profile view), fall back to descriptionImage if distinct, or Slot 01 when multiple gallery photos exist.
        const slot02 = galleryItems.find((g) => g.slot === 2);
        const slot01 = galleryItems.find((g) => g.slot === 1) || galleryItems[0];
        const detailPhoto =
          slot02
            ? { url: slot02.url, alt: slot02.alt }
            : product.descriptionImage?.trim() && product.descriptionImage.trim() !== slot01?.url
              ? { url: product.descriptionImage.trim(), alt: `${product.name} details` }
              : galleryItems.length > 1 && slot01
                ? { url: slot01.url, alt: slot01.alt }
                : null;

        const hasSubstantialRightContent =
          visibleSpecs.length >= 4 || (visibleSpecs.length > 0 && (hasNotes || hasFitPanel));
        const showBalancedTwoCol = Boolean(detailPhoto && hasSubstantialRightContent);

        if (!hasDetailText && visibleSpecs.length === 0 && !hasNotes && !hasFitPanel && !product.descriptionImage?.trim()) {
          return null;
        }

        return (
          <section className="mt-20 border-t border-t-border pt-14 space-y-8">
            {/* Full-width Product Details heading & concise description */}
            {hasDetailText && (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-7 h-px bg-[#c9a96e]" />
                  <h2 className="text-[#c9a96e] text-xl font-medium">
                    Product <span className="text-t-primary font-light">Details</span>
                  </h2>
                </div>
                <p className="text-t-secondary leading-relaxed whitespace-pre-line text-sm md:text-[15px] max-w-4xl">
                  {product.descriptionDetail}
                </p>
              </div>
            )}

            {/* Balanced 42fr / 58fr row (or compact full-width block when little content exists) */}
            {(visibleSpecs.length > 0 || hasNotes || hasFitPanel) ? (
              <div
                className={
                  showBalancedTwoCol
                    ? 'grid grid-cols-1 md:grid-cols-[minmax(0,40%)_minmax(0,1fr)] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-6 lg:gap-10 items-start'
                    : 'max-w-3xl'
                }
              >
                {showBalancedTwoCol && detailPhoto && (
                  <figure className="m-0 w-full max-w-[400px] md:max-w-none mx-auto md:mx-0 self-start">
                    <img
                      src={optimizeImageUrl(detailPhoto.url, { width: 1000 })}
                      alt={detailPhoto.alt}
                      loading="lazy"
                      className="block w-full h-auto rounded-2xl"
                    />
                  </figure>
                )}

                <div className="flex flex-col gap-4 min-w-0">
                  {visibleSpecs.length > 0 && (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-px bg-[#c9a96e]" />
                        <h2 className="text-[#c9a96e] text-xl font-medium">
                          Technical <span className="text-t-primary font-light">Specifications</span>
                        </h2>
                      </div>
                      <div className="bg-t-card border border-t-border rounded-xl overflow-hidden">
                        <table className="w-full text-sm">
                          <tbody className="divide-y divide-t-border">
                            {visibleSpecs.map((spec) => (
                              <tr key={spec.id} className="hover:bg-t-elevated/60 transition-colors">
                                <th className="text-left font-normal text-t-muted px-4 py-2.5 w-[46%]">
                                  {spec.name}
                                </th>
                                <td className="text-t-primary px-4 py-2.5">
                                  {spec.value}
                                  {spec.unit?.trim() ? ` ${spec.unit.trim()}` : ''}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {hasNotes && (
                    <div className={`grid grid-cols-1 gap-3.5 ${flushNote && finishNote ? 'sm:grid-cols-2' : ''}`}>
                      {flushNote && (
                        <div className="p-4 rounded-xl bg-t-card border border-t-border">
                          <b className="text-[#c9a96e] text-sm font-medium block">Tornado flush</b>
                          <p className="text-t-secondary text-sm leading-relaxed mt-1.5">{flushNote}</p>
                        </div>
                      )}
                      {finishNote && (
                        <div className="p-4 rounded-xl bg-t-card border border-t-border">
                          <b className="text-[#c9a96e] text-sm font-medium block">Surface finish</b>
                          <p className="text-t-secondary text-sm leading-relaxed mt-1.5">{finishNote}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {hasFitPanel && (
                    <div className="p-4 rounded-xl border border-[#c9a96e]/40 bg-[#c9a96e]/[0.07] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
                      <div className="min-w-0">
                        <b className="text-[#c9a96e] text-sm font-medium block">Before installation</b>
                        {fitNote && (
                          <p className="text-t-secondary text-sm leading-relaxed mt-1">{fitNote}</p>
                        )}
                      </div>
                      {dimensionIdx >= 0 && (
                        <button
                          type="button"
                          onClick={() => openLightboxAt(dimensionIdx)}
                          className="shrink-0 px-3.5 py-2.5 rounded-lg bg-t-surface border border-[#c9a96e]/40 text-t-primary hover:border-[#c9a96e] hover:text-[#c9a96e] text-xs font-medium transition-colors self-start sm:self-center"
                        >
                          View dimensions ↗
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : product.descriptionImage?.trim() ? (
              <div className="max-w-md">
                <img
                  src={optimizeImageUrl(product.descriptionImage, { width: 1000 })}
                  alt={`${product.name} details`}
                  loading="lazy"
                  className="block w-full h-auto rounded-2xl"
                />
              </div>
            ) : null}
          </section>
        );
      })()}

      {/* ══ SECTION 03: Image 05 — Design & Aesthetics Banner ══ */}
      <ShowcaseBannerBlock banner={sc.image05} fallbackAlt={`${product.name} Design & Aesthetics`} />

      {/* ══ SECTION 04: Image 06 & Image 07 — Material & Features Columns ══ */}
      {hasMiddleShowcase && (
        <section className="mt-14">
          {hasImg06 && hasImg07 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <ShowcaseColumnCard col={sc.image06} fallbackAlt={`${product.name} Material & Finishing`} />
              <ShowcaseColumnCard col={sc.image07} fallbackAlt={`${product.name} Features & Technology`} />
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              {hasImg06 ? (
                <ShowcaseColumnCard col={sc.image06} fallbackAlt={`${product.name} Material & Finishing`} />
              ) : (
                <ShowcaseColumnCard col={sc.image07} fallbackAlt={`${product.name} Features & Technology`} />
              )}
            </div>
          )}
        </section>
      )}

      {/* ══ SECTION 05: Image 08 — Lifestyle & Customer Benefits Banner ══ */}
      <ShowcaseBannerBlock banner={sc.image08} fallbackAlt={`${product.name} Lifestyle`} hideCta contrastSubtitle />

      {/* Optional slot for Reviews strip injected by live Product Detail page */}
      {children}

      {/* ══ SECTION 06: Related Products ══ */}
      {showRelated && (
        <section className="mt-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-px bg-[#c9a96e]" />
            <h2 className="text-t-primary text-2xl font-light">
              You May Also <span className="gold-text font-bold">Like</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => {
              const thumb = getNormalizedGallerySlots(p).find((s) => s.url)?.url || p.images?.[0] || '';
              return (
                <Link
                  key={p._id}
                  href={isPreview ? '#' : `/products/${p._id}`}
                  onClick={(e) => { if (isPreview) e.preventDefault(); }}
                  className="group bg-t-card rounded-xl overflow-hidden border border-t-border hover:border-[#c9a96e]/30 transition-all"
                >
                  <div className="h-44 overflow-hidden bg-t-elevated">
                    {thumb ? (
                      <img
                        src={optimizeImageUrl(thumb, { width: 480 })}
                        alt={p.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-t-faint">
                        <Package size={28} className="opacity-30" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-t-secondary text-xs mb-0.5">{p.category}</p>
                    <p className="text-t-primary text-sm font-medium line-clamp-1">{getProductDisplayTitle(p)}</p>
                    <p className="text-[#c9a96e] font-bold text-sm mt-1">
                      ৳{(Number(p.price) || 0).toLocaleString()}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
