'use client';

import { useState } from 'react';
import { Monitor, Smartphone, X } from 'lucide-react';
import ProductDetailView from '@/components/ProductDetailView';
import type { ProductRecord } from '@/lib/product-system';

interface LiveProductPreviewProps {
  product: ProductRecord;
  relatedProducts: ProductRecord[];
  onClose: () => void;
}

export default function LiveProductPreview({
  product,
  relatedProducts,
  onClose,
}: LiveProductPreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col">
      {/* Top Preview Bar */}
      <div className="h-14 px-5 bg-[#0c0c0b] border-b border-t-border flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-[#c9a96e]/15 text-[#c9a96e]">
            Live Preview
          </span>
          <span className="text-t-secondary text-xs hidden sm:inline">
            Unsaved changes are shown here — nothing has been published yet.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-t-card border border-t-border rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewport === 'desktop' ? 'bg-[#c9a96e] text-black' : 'text-t-secondary hover:text-t-primary'
              }`}
            >
              <Monitor size={13} /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewport === 'mobile' ? 'bg-[#c9a96e] text-black' : 'text-t-secondary hover:text-t-primary'
              }`}
            >
              <Smartphone size={13} /> Mobile
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-t-border text-t-secondary hover:text-t-primary hover:bg-t-card text-xs"
          >
            <X size={14} /> Back to Editor
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center bg-[#050505]">
        <div
          className={`bg-t-bg border border-t-border rounded-2xl overflow-y-auto transition-all duration-300 ${
            viewport === 'mobile' ? 'w-[390px] max-w-full shadow-2xl' : 'w-full max-w-7xl'
          }`}
        >
          <ProductDetailView
            product={product}
            related={relatedProducts}
            isPreview
          />
        </div>
      </div>
    </div>
  );
}
