'use client';

import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { ZoomIn } from 'lucide-react';

interface ProductImageZoomProps {
  src: string;
  zoomSrc?: string;
  alt: string;
  zoomScale?: number;
  fallbackSrc?: string;
  objectFit?: 'cover' | 'contain';
  intrinsic?: boolean;
  priority?: boolean;
  onOpenFullscreen?: () => void;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function ProductImageZoom({
  src,
  zoomSrc,
  alt,
  zoomScale = 2,
  fallbackSrc = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=85',
  objectFit = 'cover',
  intrinsic = false,
  priority = false,
  onOpenFullscreen,
  className = '',
  imgClassName = '',
  children,
}: ProductImageZoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const rafRef = useRef<number | null>(null);
  const supportsHoverRef = useRef(false);
  const isZoomingRef = useRef(false);
  const pendingCoordsRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    supportsHoverRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      supportsHoverRef.current = e.matches;
      if (!e.matches) resetZoom();
    };
    mq.addEventListener?.('change', onChange);
    return () => {
      mq.removeEventListener?.('change', onChange);
    };
  }, []);

  const resetZoom = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCoordsRef.current = null;
    isZoomingRef.current = false;
    const img = imgRef.current;
    if (!img) return;
    img.style.transform = 'scale(1)';
  };

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCoordsRef.current = null;
    isZoomingRef.current = false;
    const img = imgRef.current;
    if (img) {
      img.style.transformOrigin = '50% 50%';
      img.style.transform = 'scale(1)';
    }
  }, [src]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const computeOriginPercent = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container) return { x: 50, y: 50 };

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: 50, y: 50 };

    const relX = clientX - rect.left;
    const relY = clientY - rect.top;

    if (
      !intrinsic &&
      objectFit === 'contain' &&
      img &&
      img.naturalWidth > 0 &&
      img.naturalHeight > 0
    ) {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = rect.width / rect.height;

      let renderedW = rect.width;
      let renderedH = rect.height;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > boxRatio) {
        renderedH = rect.width / imgRatio;
        offsetY = (rect.height - renderedH) / 2;
      } else {
        renderedW = rect.height * imgRatio;
        offsetX = (rect.width - renderedW) / 2;
      }

      const clampedX = clamp(relX, offsetX, offsetX + renderedW);
      const clampedY = clamp(relY, offsetY, offsetY + renderedH);

      return {
        x: (clampedX / rect.width) * 100,
        y: (clampedY / rect.height) * 100,
      };
    }

    return {
      x: clamp((relX / rect.width) * 100, 0, 100),
      y: clamp((relY / rect.height) * 100, 0, 100),
    };
  };

  const applyZoomAt = (clientX: number, clientY: number) => {
    pendingCoordsRef.current = { x: clientX, y: clientY };
    if (rafRef.current !== null) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const coords = pendingCoordsRef.current;
      const img = imgRef.current;
      if (!coords || !img || !isZoomingRef.current) return;

      const { x, y } = computeOriginPercent(coords.x, coords.y);
      img.style.transformOrigin = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
      img.style.transform = `scale(${zoomScale})`;
    });
  };

  const canHoverZoom = (e: PointerEvent<HTMLDivElement>) =>
    e.pointerType === 'mouse' && supportsHoverRef.current;

  const isInteractiveControl = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest('button, a'));

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (!canHoverZoom(e) || isInteractiveControl(e.target)) return;
    isZoomingRef.current = true;
    applyZoomAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!canHoverZoom(e)) return;
    if (isInteractiveControl(e.target)) {
      if (isZoomingRef.current) resetZoom();
      return;
    }
    if (!isZoomingRef.current) isZoomingRef.current = true;
    applyZoomAt(e.clientX, e.clientY);
  };

  const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    resetZoom();
  };

  const displaySrc = zoomSrc || src;

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={resetZoom}
      className={`overflow-hidden [@media(hover:hover)_and_(pointer:fine)]:cursor-zoom-in ${className}`}
    >
      <img
        ref={imgRef}
        src={displaySrc}
        alt={alt}
        draggable={false}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={`${
          intrinsic
            ? 'block w-full h-auto'
            : `absolute inset-0 w-full h-full ${
                objectFit === 'contain' ? 'object-contain' : 'object-cover object-center'
              }`
        } select-none will-change-transform ${imgClassName}`}
        style={{
          transform: 'scale(1)',
          transformOrigin: '50% 50%',
          transition: 'transform 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
        onError={(e) => {
          const el = e.currentTarget;
          if (src && el.src !== src) {
            el.src = src;
          } else if (fallbackSrc && el.src !== fallbackSrc) {
            el.src = fallbackSrc;
          }
        }}
      />
      {onOpenFullscreen && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenFullscreen();
          }}
          aria-label="Open fullscreen image viewer"
          title="Fullscreen zoom"
          className="absolute top-4 right-4 z-10 cursor-pointer w-9 h-9 rounded-full bg-black/60 hover:bg-[#c9a96e] text-white hover:text-black border border-white/15 backdrop-blur-md flex items-center justify-center transition-all duration-200"
        >
          <ZoomIn size={16} />
        </button>
      )}
      {children}
    </div>
  );
}
