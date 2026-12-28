'use client';
import { useState, useRef, useCallback } from 'react';
import { Upload, X, Check } from 'lucide-react';

export const inp   = 'w-full bg-t-card border border-t-border text-t-primary text-sm px-4 py-2.5 rounded-lg outline-none focus:border-[#c9a96e]/60 transition-colors placeholder-t-muted';
export const label = 'text-t-secondary text-xs uppercase tracking-wider mb-1.5 block';

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
  const d = await res.json();
  if (!d.success) throw new Error(d.message);
  return d.url;
}

export function Confirm({ msg, onYes, onNo }: { msg: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-t-elevated border border-t-border rounded-2xl p-6 max-w-sm w-full">
        <p className="text-t-primary mb-6 text-center">{msg}</p>
        <div className="flex gap-3">
          <button onClick={onNo}  className="flex-1 py-2.5 border border-t-border text-t-secondary rounded-lg text-sm hover:bg-t-card transition-colors">Cancel</button>
          <button onClick={onYes} className="flex-1 py-2.5 bg-red-500/80 hover:bg-red-500 text-white rounded-lg text-sm transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );
}

export function Toast({ msg, type }: { msg: string; type: 'success' | 'error' }) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl text-sm font-medium flex items-center gap-2 shadow-2xl animate-[fadeInUp_0.3s_ease] ${type === 'success' ? 'bg-[#c9a96e] text-black' : 'bg-red-500 text-white'}`}>
      {type === 'success' ? <Check size={15} /> : <X size={15} />} {msg}
    </div>
  );
}

export function ImgUpload({ value, onChange, label: lbl = 'Image' }: {
  value: string; onChange: (url: string) => void; label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging]   = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) { setError('Only image files are allowed.'); return; }
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Check Cloudinary credentials.');
    }
    setUploading(false);
  }, [onChange]);

  const onDrop  = (e: React.DragEvent) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) upload(f); };
  const onPaste = (e: React.ClipboardEvent) => { const item = Array.from(e.clipboardData.items).find(i => i.type.startsWith('image/')); if (item) { const f = item.getAsFile(); if (f) upload(f); } };

  return (
    <div>
      <span className={label}>{lbl}</span>
      <div
        tabIndex={0}
        onDrop={onDrop}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onPaste={onPaste}
        onClick={() => !uploading && fileRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all outline-none focus:border-[#c9a96e]/50 ${error ? 'border-red-500/60 bg-red-500/5' : dragging ? 'border-[#c9a96e] bg-[#c9a96e]/5' : 'border-t-border hover:border-[#c9a96e]/40 hover:bg-t-card'}`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" />
            <p className="text-t-muted text-xs">Uploading…</p>
          </div>
        ) : value ? (
          <div className="flex items-center gap-4">
            <img src={value} alt="" className="w-20 h-16 object-cover rounded-lg border border-t-border flex-shrink-0" onError={e => (e.currentTarget.style.display = 'none')} />
            <div className="text-left flex-1 min-w-0">
              <p className="text-t-muted text-xs mb-0.5">Image uploaded ✓</p>
              <p className="text-[#c9a96e] text-xs">Click to replace · Drag new · Paste (Ctrl+V)</p>
            </div>
            <button type="button" onClick={e => { e.stopPropagation(); onChange(''); }} className="text-t-faint hover:text-red-400 transition-colors flex-shrink-0"><X size={16} /></button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-2">
            <div className="w-10 h-10 rounded-full bg-t-card flex items-center justify-center"><Upload size={18} className="text-t-muted" /></div>
            <div>
              <p className="text-t-muted text-sm">Drag & drop image here</p>
              <p className="text-t-faint text-xs mt-0.5">or <span className="text-[#c9a96e]">click to browse</span> · paste with Ctrl+V</p>
            </div>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
      </div>
      {error && (
        <p className="mt-1.5 text-red-400 text-xs flex items-center gap-1">
          <X size={11} /> {error}
        </p>
      )}
    </div>
  );
}
