'use client';

import { useRef, useState } from 'react';
import {
  Upload, Trash2, RefreshCw, GripVertical, Image as ImageIcon,
  AlertCircle, CheckCircle2, FolderUp,
} from 'lucide-react';
import type { IGalleryImage } from '@/lib/models/Product';
import type { ITemplateGalleryGuideline } from '@/lib/models/CategoryTemplate';
import { DEFAULT_GALLERY_GUIDELINES } from '@/lib/product-system';
import { formatBytes, uploadImageWithProgress } from './uploadHelper';

interface GalleryUploadSectionProps {
  slots: IGalleryImage[];
  guidelines?: ITemplateGalleryGuideline[];
  onChange: (nextSlots: IGalleryImage[]) => void;
  productName?: string;
  compact?: boolean;
}

interface SlotUploadState {
  progress: number;
  uploading: boolean;
  error: string | null;
  failedFile: File | null;
}

export default function GalleryUploadSection({
  slots,
  guidelines = DEFAULT_GALLERY_GUIDELINES,
  onChange,
  productName = '',
  compact = false,
}: GalleryUploadSectionProps) {
  const [uploadStates, setUploadStates] = useState<Record<number, SlotUploadState>>({});
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [draggingCardSlot, setDraggingCardSlot] = useState<number | null>(null);
  const multiInputRef = useRef<HTMLInputElement>(null);

  const normalized: IGalleryImage[] = [1, 2, 3, 4].map((n) => {
    const slot = n as 1 | 2 | 3 | 4;
    return slots.find((s) => s.slot === slot) || { slot, url: '', alt: '' };
  });

  const filledCount = normalized.filter((s) => Boolean(s.url?.trim())).length;

  const updateSlot = (slotNum: 1 | 2 | 3 | 4, patch: Partial<IGalleryImage>) => {
    const next = normalized.map((s) => (s.slot === slotNum ? { ...s, ...patch, slot: slotNum } : s));
    onChange(next);
  };

  const setSlotUploadState = (slotNum: number, patch: Partial<SlotUploadState>) => {
    setUploadStates((prev) => {
      const base: SlotUploadState = prev[slotNum] ?? {
        progress: 0,
        uploading: false,
        error: null,
        failedFile: null,
      };
      return {
        ...prev,
        [slotNum]: {
          ...base,
          ...patch,
        },
      };
    });
  };

  const handleFileForSlot = async (slotNum: 1 | 2 | 3 | 4, file: File) => {
    setSlotUploadState(slotNum, { uploading: true, progress: 5, error: null, failedFile: null });
    try {
      const res = await uploadImageWithProgress(file, (pct) => {
        setSlotUploadState(slotNum, { progress: pct });
      });
      const current = normalized.find((s) => s.slot === slotNum);
      const guide = guidelines.find((g) => g.slot === slotNum) || DEFAULT_GALLERY_GUIDELINES[slotNum - 1];
      updateSlot(slotNum, {
        url: res.url,
        alt: current?.alt?.trim() || (productName ? `${productName} - ${guide.title}` : guide.title),
        width: res.width,
        height: res.height,
        fileSize: res.bytes,
      });
      setSlotUploadState(slotNum, { uploading: false, progress: 100, error: null, failedFile: null });
    } catch (err) {
      setSlotUploadState(slotNum, {
        uploading: false,
        progress: 0,
        error: err instanceof Error ? err.message : 'Upload failed',
        failedFile: file,
      });
    }
  };

  const handleMultiFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).slice(0, 4);
    const emptySlots = normalized.filter((s) => !s.url?.trim()).map((s) => s.slot);
    const targetSlots: (1 | 2 | 3 | 4)[] =
      emptySlots.length >= files.length
        ? emptySlots.slice(0, files.length)
        : ([1, 2, 3, 4] as (1 | 2 | 3 | 4)[]).slice(0, files.length);

    await Promise.all(
      files.map((file, i) => handleFileForSlot(targetSlots[i], file))
    );
  };

  const swapSlots = (fromSlot: number, toSlot: number) => {
    if (fromSlot === toSlot) return;
    const a = normalized.find((s) => s.slot === fromSlot);
    const b = normalized.find((s) => s.slot === toSlot);
    if (!a || !b) return;
    const next = normalized.map((s) => {
      if (s.slot === fromSlot) return { ...b, slot: fromSlot as 1 | 2 | 3 | 4 };
      if (s.slot === toSlot) return { ...a, slot: toSlot as 1 | 2 | 3 | 4 };
      return s;
    });
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-t-primary font-semibold text-base flex items-center gap-2">
            <ImageIcon size={16} className="text-[#c9a96e]" />
            Product Image Gallery
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                filledCount === 4
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'bg-[#c9a96e]/15 text-[#c9a96e] border border-[#c9a96e]/25'
              }`}
            >
              {filledCount}/4 Images
            </span>
          </h3>
          <p className="text-t-faint text-xs mt-0.5">
            Drag &amp; drop to upload or drag cards by the grip icon to reorder slots. Image 01 is the primary product image.
          </p>
        </div>

        <button
          type="button"
          onClick={() => multiInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#c9a96e]/35 text-[#c9a96e] hover:bg-[#c9a96e]/10 text-xs font-medium transition-colors"
        >
          <FolderUp size={14} /> Upload Multiple
        </button>
        <input
          ref={multiInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(e) => {
            handleMultiFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'}`}>
        {normalized.map((item) => {
          const guide = guidelines.find((g) => g.slot === item.slot) || DEFAULT_GALLERY_GUIDELINES[item.slot - 1];
          const st = uploadStates[item.slot];
          const isTech = item.slot === 4;
          const isRequired = item.slot === 1;

          return (
            <div
              key={item.slot}
              draggable={Boolean(item.url)}
              onDragStart={() => setDraggingCardSlot(item.slot)}
              onDragEnd={() => {
                setDraggingCardSlot(null);
                setDragOverSlot(null);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlot(item.slot);
              }}
              onDragLeave={() => setDragOverSlot(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverSlot(null);
                if (draggingCardSlot !== null) {
                  swapSlots(draggingCardSlot, item.slot);
                  setDraggingCardSlot(null);
                  return;
                }
                const f = e.dataTransfer.files?.[0];
                if (f) handleFileForSlot(item.slot, f);
              }}
              className={`bg-t-card border rounded-2xl p-3.5 flex flex-col gap-3 transition-all ${
                dragOverSlot === item.slot
                  ? 'border-[#c9a96e] ring-2 ring-[#c9a96e]/25'
                  : 'border-t-border hover:border-[#c9a96e]/30'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-[#c9a96e]/15 text-[#c9a96e]">
                      IMAGE 0{item.slot}
                    </span>
                    {isRequired && (
                      <span className="text-[10px] text-amber-400 font-medium">Primary</span>
                    )}
                    {item.url && (
                      <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-t-primary text-xs font-semibold mt-1.5 truncate">{guide.title}</p>
                  <p className="text-t-faint text-[11px] leading-snug line-clamp-2 mt-0.5">{guide.hint}</p>
                </div>
                {item.url && (
                  <span
                    title="Drag to reorder slot"
                    className="text-t-faint hover:text-[#c9a96e] cursor-grab p-1 shrink-0"
                  >
                    <GripVertical size={14} />
                  </span>
                )}
              </div>

              {/* 4:5 Upload / Preview Frame (preserves legacy images without cropping) */}
              <label className="relative block aspect-[4/5] w-full rounded-xl overflow-hidden border-2 border-dashed border-t-border hover:border-[#c9a96e]/50 bg-t-surface cursor-pointer transition-colors group">
                {st?.uploading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-black/75 z-10">
                    <div className="w-7 h-7 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin mb-2" />
                    <span className="text-xs text-[#c9a96e] font-medium">{st.progress}%</span>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-[#c9a96e] transition-all duration-200"
                        style={{ width: `${st.progress}%` }}
                      />
                    </div>
                  </div>
                ) : null}

                {item.url ? (
                  <>
                    <img
                      src={item.url}
                      alt={item.alt || guide.title}
                      className={`w-full h-full object-contain bg-white ${isTech ? 'p-2' : ''}`}
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <span className="px-3 py-1.5 rounded-lg bg-[#c9a96e] text-black text-[11px] font-semibold">
                        Replace
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          updateSlot(item.slot, { url: '', alt: '', width: undefined, height: undefined, fileSize: undefined });
                        }}
                        className="p-1.5 rounded-lg bg-red-500/90 text-white hover:bg-red-500"
                        title="Remove image"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                    <div className="w-10 h-10 rounded-full bg-t-card border border-t-border flex items-center justify-center mb-2.5 group-hover:border-[#c9a96e]/40">
                      <Upload size={16} className="text-[#c9a96e]" />
                    </div>
                    <p className="text-t-secondary text-xs font-medium">Click or Drag Image</p>
                    <p className="text-t-faint text-[10px] mt-1">
                      {guide.resolution} · {guide.ratio}
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileForSlot(item.slot, f);
                    e.target.value = '';
                  }}
                />
              </label>

              {/* Metadata & Error Retry */}
              {st?.error && (
                <div className="flex items-center justify-between gap-2 text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-2.5 py-1.5">
                  <span className="flex items-center gap-1 truncate">
                    <AlertCircle size={12} className="shrink-0" /> {st.error}
                  </span>
                  {st.failedFile && (
                    <button
                      type="button"
                      onClick={() => handleFileForSlot(item.slot, st.failedFile!)}
                      className="inline-flex items-center gap-1 text-[#c9a96e] font-semibold shrink-0 hover:underline"
                    >
                      <RefreshCw size={11} /> Retry
                    </button>
                  )}
                </div>
              )}

              {item.url && (item.width || item.fileSize) && (
                <div className="flex items-center justify-between text-[10px] text-t-faint px-0.5">
                  <span>{item.width && item.height ? `${item.width} × ${item.height} px` : guide.resolution}</span>
                  <span>{formatBytes(item.fileSize)}</span>
                </div>
              )}

              {/* Alt Text Input */}
              <input
                value={item.alt || ''}
                onChange={(e) => updateSlot(item.slot, { alt: e.target.value })}
                placeholder={`Alt text for Image 0${item.slot}…`}
                className="w-full bg-t-surface border border-t-border text-t-primary text-xs px-3 py-1.5 rounded-lg outline-none focus:border-[#c9a96e]/50 placeholder-t-faint"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
