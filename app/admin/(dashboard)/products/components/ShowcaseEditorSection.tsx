'use client';

import { useState } from 'react';
import {
  Sparkles, Upload, Trash2, ChevronDown, Plus, X, AlertCircle, RefreshCw,
} from 'lucide-react';
import type { IProductShowcase, IShowcaseBanner, IShowcaseColumn } from '@/lib/models/Product';
import { normalizeProductShowcase } from '@/lib/product-system';
import { uploadImageWithProgress } from './uploadHelper';

interface ShowcaseEditorSectionProps {
  showcase?: IProductShowcase;
  onChange: (next: Required<IProductShowcase>) => void;
}

const ICON_CHOICES = ['Check', 'Shield', 'Sparkles', 'Droplets', 'Layers', 'Award', 'Zap', 'Star', 'Ruler'];

const smallInp =
  'w-full bg-t-surface border border-t-border text-t-primary text-xs px-3 py-2 rounded-lg outline-none focus:border-[#c9a96e]/60 placeholder-t-faint';
const smallLbl = 'text-[10px] font-semibold uppercase tracking-wider text-t-faint block mb-1';

function ShowcaseImageDrop({
  url,
  aspectClass,
  resolution,
  onUploaded,
  onRemove,
}: {
  url: string;
  aspectClass: string;
  resolution: string;
  onUploaded: (url: string) => void;
  onRemove: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [failedFile, setFailedFile] = useState<File | null>(null);

  const runUpload = async (file: File) => {
    setUploading(true);
    setProgress(5);
    setError(null);
    setFailedFile(null);
    try {
      const res = await uploadImageWithProgress(file, setProgress);
      onUploaded(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setFailedFile(file);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) runUpload(f);
        }}
        className={`relative block ${aspectClass} w-full rounded-xl overflow-hidden border-2 border-dashed border-t-border hover:border-[#c9a96e]/50 bg-t-surface cursor-pointer group`}
      >
        {uploading && (
          <div className="absolute inset-0 bg-black/75 z-10 flex flex-col items-center justify-center p-4">
            <div className="w-6 h-6 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin mb-2" />
            <span className="text-xs text-[#c9a96e]">{progress}%</span>
          </div>
        )}

        {url ? (
          <>
            <img src={url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-[#c9a96e] text-black text-xs font-semibold">
                Replace Image
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onRemove();
                }}
                className="p-1.5 rounded-lg bg-red-500/90 text-white hover:bg-red-500"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <Upload size={18} className="text-[#c9a96e] mb-2" />
            <p className="text-t-secondary text-xs font-medium">Click or Drag Showcase Image</p>
            <p className="text-t-faint text-[11px] mt-0.5">{resolution}</p>
          </div>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) runUpload(f);
            e.target.value = '';
          }}
        />
      </label>

      {error && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-2.5 py-1.5">
          <span className="flex items-center gap-1"><AlertCircle size={12} /> {error}</span>
          {failedFile && (
            <button type="button" onClick={() => runUpload(failedFile)} className="text-[#c9a96e] inline-flex items-center gap-1 font-medium">
              <RefreshCw size={11} /> Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function BannerCardEditor({
  tag,
  title,
  value,
  onChange,
}: {
  tag: string;
  title: string;
  value: IShowcaseBanner;
  onChange: (next: IShowcaseBanner) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const patch = (p: Partial<IShowcaseBanner>) => onChange({ ...value, ...p });

  return (
    <div className="bg-t-card border border-t-border rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-[#c9a96e]/15 text-[#c9a96e]">
            {tag}
          </span>
          <div>
            <h4 className="text-t-primary text-sm font-semibold">{title}</h4>
            <p className="text-t-faint text-[11px]">Full-width 16:9 landscape banner · 1920 × 1080 px</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs text-t-secondary">Enable</span>
            <div
              onClick={() => patch({ enabled: !value.enabled })}
              className={`w-9 h-5 rounded-full transition-colors relative ${value.enabled ? 'bg-[#c9a96e]' : 'bg-t-surface border border-t-border'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${value.enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
          </label>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1.5 text-xs text-[#c9a96e] hover:underline"
          >
            Content Settings
            <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <ShowcaseImageDrop
        url={value.image || ''}
        aspectClass="aspect-[16/9] max-h-64"
        resolution="1920 × 1080 px · 16:9 Landscape"
        onUploaded={(url) => patch({ image: url, enabled: true })}
        onRemove={() => patch({ image: '' })}
      />

      {expanded && (
        <div className="border-t border-t-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={smallLbl}>Subtitle</label>
            <input value={value.subtitle || ''} onChange={(e) => patch({ subtitle: e.target.value })} className={smallInp} placeholder="Architectural Craftsmanship" />
          </div>
          <div>
            <label className={smallLbl}>Main Heading</label>
            <input value={value.heading || ''} onChange={(e) => patch({ heading: e.target.value })} className={smallInp} placeholder="Seamless Luxury Design" />
          </div>
          <div className="sm:col-span-2">
            <label className={smallLbl}>Description</label>
            <textarea rows={2} value={value.description || ''} onChange={(e) => patch({ description: e.target.value })} className={smallInp} placeholder="Optional editorial description…" />
          </div>
          <div>
            <label className={smallLbl}>Image Alt Text</label>
            <input value={value.alt || ''} onChange={(e) => patch({ alt: e.target.value })} className={smallInp} />
          </div>
          <div>
            <label className={smallLbl}>Text Color</label>
            <div className="flex gap-2">
              <input type="color" value={value.textColor || '#ffffff'} onChange={(e) => patch({ textColor: e.target.value })} className="h-8 w-10 rounded bg-t-surface border border-t-border cursor-pointer" />
              <input value={value.textColor || '#ffffff'} onChange={(e) => patch({ textColor: e.target.value })} className={smallInp} />
            </div>
          </div>
          <div>
            <label className={smallLbl}>Desktop Text Position</label>
            <select value={value.textPosition || 'left'} onChange={(e) => patch({ textPosition: e.target.value as IShowcaseBanner['textPosition'] })} className={smallInp}>
              <option value="left">Center Left</option>
              <option value="center">Center</option>
              <option value="right">Center Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="bottom-center">Bottom Center</option>
              <option value="bottom-right">Bottom Right</option>
            </select>
          </div>
          <div>
            <label className={smallLbl}>Mobile Text Position</label>
            <select value={value.mobileTextPosition || 'overlay-bottom'} onChange={(e) => patch({ mobileTextPosition: e.target.value as IShowcaseBanner['mobileTextPosition'] })} className={smallInp}>
              <option value="overlay-bottom">Overlay Bottom</option>
              <option value="overlay-center">Overlay Center</option>
              <option value="below">Below Image</option>
            </select>
          </div>
          <div>
            <label className={smallLbl}>Text Alignment</label>
            <select value={value.textAlign || 'left'} onChange={(e) => patch({ textAlign: e.target.value as IShowcaseBanner['textAlign'] })} className={smallInp}>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
          <div>
            <label className={smallLbl}>Overlay Opacity ({value.overlayOpacity ?? 55}%)</label>
            <input
              type="range"
              min={0}
              max={90}
              value={value.overlayOpacity ?? 55}
              onChange={(e) => patch({ overlayOpacity: +e.target.value })}
              className="w-full accent-[#c9a96e]"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-t-secondary cursor-pointer">
              <input type="checkbox" checked={value.showText !== false} onChange={(e) => patch({ showText: e.target.checked })} className="accent-[#c9a96e]" />
              Show Text Overlay
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-t-secondary cursor-pointer">
              <input type="checkbox" checked={value.overlayEnabled !== false} onChange={(e) => patch({ overlayEnabled: e.target.checked })} className="accent-[#c9a96e]" />
              Background Overlay
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-t-secondary cursor-pointer">
              <input type="checkbox" checked={Boolean(value.ctaEnabled)} onChange={(e) => patch({ ctaEnabled: e.target.checked })} className="accent-[#c9a96e]" />
              Include CTA Button
            </label>
          </div>

          {value.ctaEnabled && (
            <>
              <div>
                <label className={smallLbl}>Button Label</label>
                <input value={value.ctaLabel || ''} onChange={(e) => patch({ ctaLabel: e.target.value })} className={smallInp} placeholder="Explore More" />
              </div>
              <div>
                <label className={smallLbl}>Button URL</label>
                <input value={value.ctaUrl || ''} onChange={(e) => patch({ ctaUrl: e.target.value })} className={smallInp} placeholder="/services" />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ColumnCardEditor({
  tag,
  title,
  positionLabel,
  value,
  onChange,
}: {
  tag: string;
  title: string;
  positionLabel: string;
  value: IShowcaseColumn;
  onChange: (next: IShowcaseColumn) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const patch = (p: Partial<IShowcaseColumn>) => onChange({ ...value, ...p });
  const points = value.featurePoints || [];

  return (
    <div className="bg-t-card border border-t-border rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-[#c9a96e]/15 text-[#c9a96e]">
              {tag}
            </span>
            <span className="text-[10px] text-t-faint uppercase tracking-wider">{positionLabel}</span>
          </div>
          <h4 className="text-t-primary text-sm font-semibold mt-1">{title}</h4>
        </div>
        <div className="flex items-center gap-3">
          <div
            onClick={() => patch({ enabled: !value.enabled })}
            className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${value.enabled ? 'bg-[#c9a96e]' : 'bg-t-surface border border-t-border'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${value.enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </div>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline"
          >
            Edit <ChevronDown size={13} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <ShowcaseImageDrop
        url={value.image || ''}
        aspectClass="aspect-square"
        resolution="1600 × 1600 px · 1:1 Square"
        onUploaded={(url) => patch({ image: url, enabled: true })}
        onRemove={() => patch({ image: '' })}
      />

      {expanded && (
        <div className="border-t border-t-border pt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={smallLbl}>Subtitle</label>
              <input value={value.subtitle || ''} onChange={(e) => patch({ subtitle: e.target.value })} className={smallInp} />
            </div>
            <div>
              <label className={smallLbl}>Heading</label>
              <input value={value.heading || ''} onChange={(e) => patch({ heading: e.target.value })} className={smallInp} />
            </div>
          </div>
          <div>
            <label className={smallLbl}>Description</label>
            <textarea rows={2} value={value.description || ''} onChange={(e) => patch({ description: e.target.value })} className={smallInp} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={smallLbl}>Alt Text</label>
              <input value={value.alt || ''} onChange={(e) => patch({ alt: e.target.value })} className={smallInp} />
            </div>
            <div>
              <label className={smallLbl}>Text Placement</label>
              <select value={value.textPlacement || 'below'} onChange={(e) => patch({ textPlacement: e.target.value as 'below' | 'overlay' })} className={smallInp}>
                <option value="below">Below Image</option>
                <option value="overlay">Overlay on Image</option>
              </select>
            </div>
            <div>
              <label className={smallLbl}>Alignment</label>
              <select value={value.textAlign || 'left'} onChange={(e) => patch({ textAlign: e.target.value as 'left' | 'center' | 'right' })} className={smallInp}>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>

          {/* Dynamic Feature Points */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <label className={smallLbl} style={{ marginBottom: 0 }}>Feature Points</label>
              <button
                type="button"
                onClick={() =>
                  patch({
                    featurePoints: [...points, { id: `fp_${Date.now()}`, text: '', icon: 'Check' }],
                  })
                }
                className="inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:underline"
              >
                <Plus size={12} /> Add Point
              </button>
            </div>
            {points.map((pt, idx) => (
              <div key={pt.id} className="flex items-center gap-2">
                <select
                  value={pt.icon || 'Check'}
                  onChange={(e) => {
                    const next = [...points];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    patch({ featurePoints: next });
                  }}
                  className="bg-t-surface border border-t-border text-t-secondary text-xs px-2 py-2 rounded-lg"
                >
                  {ICON_CHOICES.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
                <input
                  value={pt.text}
                  onChange={(e) => {
                    const next = [...points];
                    next[idx] = { ...next[idx], text: e.target.value };
                    patch({ featurePoints: next });
                  }}
                  placeholder="Feature bullet point…"
                  className={smallInp}
                />
                <button
                  type="button"
                  onClick={() => patch({ featurePoints: points.filter((_, j) => j !== idx) })}
                  className="p-1.5 text-t-faint hover:text-red-400"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShowcaseEditorSection({
  showcase,
  onChange,
}: ShowcaseEditorSectionProps) {
  const sc = normalizeProductShowcase(showcase);
  const count = [sc.image05, sc.image06, sc.image07, sc.image08].filter((s) => Boolean(s.image?.trim())).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-t-primary font-semibold text-base flex items-center gap-2">
            <Sparkles size={16} className="text-[#c9a96e]" />
            Premium Product Showcase
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                count === 4
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'bg-[#c9a96e]/15 text-[#c9a96e] border border-[#c9a96e]/25'
              }`}
            >
              {count}/4 Images
            </span>
          </h3>
          <p className="text-t-faint text-xs mt-0.5">
            Visual layout mirrors the live frontend showcase. Leave any slot empty or disabled to hide it automatically.
          </p>
        </div>
      </div>

      {/* Image 05: Full-Width Banner */}
      <BannerCardEditor
        tag="IMAGE 05"
        title="Design & Aesthetics"
        value={sc.image05}
        onChange={(image05) => onChange({ ...sc, image05 })}
      />

      {/* Image 06 (Left) & Image 07 (Right) Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ColumnCardEditor
          tag="IMAGE 06"
          title="Material & Finishing"
          positionLabel="Left Column"
          value={sc.image06}
          onChange={(image06) => onChange({ ...sc, image06 })}
        />
        <ColumnCardEditor
          tag="IMAGE 07"
          title="Features & Technology"
          positionLabel="Right Column"
          value={sc.image07}
          onChange={(image07) => onChange({ ...sc, image07 })}
        />
      </div>

      {/* Image 08: Full-Width Lifestyle Banner */}
      <BannerCardEditor
        tag="IMAGE 08"
        title="Lifestyle & Customer Benefits"
        value={sc.image08}
        onChange={(image08) => onChange({ ...sc, image08 })}
      />
    </div>
  );
}
