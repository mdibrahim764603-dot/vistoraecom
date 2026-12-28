'use client';
import { useEffect, useState } from 'react';
import AdminShell, { ToastState } from '../components/AdminShell';
import {
  Plus, Trash2, Youtube, ToggleLeft, ToggleRight,
  Save, Link2, ChevronUp, ChevronDown, Eye, EyeOff,
} from 'lucide-react';

interface VideoItem { title: string; youtubeId: string; active: boolean; }
interface Config { enabled: boolean; videos: VideoItem[]; }

function parseYoutubeId(raw: string): string {
  const s = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const url = new URL(s);
    if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('?')[0];
    if (url.searchParams.get('v')) return url.searchParams.get('v')!;
    const m = url.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
  } catch { /**/ }
  return s;
}

/* ─────────────────────────────────────────────
   Reusable video-section card
───────────────────────────────────────────── */
function VideoCard({
  title, badge, apiEndpoint,
}: {
  title: string;
  badge: string;
  apiEndpoint: string;
}) {
  const [config, setConfig]   = useState<Config>({ enabled: true, videos: [] });
  const [loaded, setLoaded]   = useState(false);
  const [saving, setSaving]   = useState(false);
  const [rawUrls, setRawUrls] = useState<string[]>([]);
  const [toast, setToast]     = useState<string>('');

  useEffect(() => {
    fetch(apiEndpoint)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setConfig(d.data);
          setRawUrls(d.data.videos.map((v: VideoItem) => v.youtubeId));
        }
      })
      .finally(() => setLoaded(true));
  }, [apiEndpoint]);

  const save = async () => {
    setSaving(true);
    const resolved: Config = {
      ...config,
      videos: config.videos.map((v, i) => ({
        ...v,
        youtubeId: parseYoutubeId(rawUrls[i] ?? v.youtubeId),
      })),
    };
    const res  = await fetch(apiEndpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resolved),
    });
    const data = await res.json();
    setSaving(false);
    if (data.success) {
      setConfig(data.data);
      setRawUrls(data.data.videos.map((v: VideoItem) => v.youtubeId));
      setToast('Saved!');
      setTimeout(() => setToast(''), 2500);
    } else {
      setToast('Save failed');
      setTimeout(() => setToast(''), 2500);
    }
  };

  const addVideo = () => {
    setConfig(c => ({ ...c, videos: [...c.videos, { title: '', youtubeId: '', active: true }] }));
    setRawUrls(r => [...r, '']);
  };

  const removeVideo = (i: number) => {
    setConfig(c => ({ ...c, videos: c.videos.filter((_, idx) => idx !== i) }));
    setRawUrls(r => r.filter((_, idx) => idx !== i));
  };

  const moveVideo = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    setConfig(c => {
      const v = [...c.videos]; [v[i], v[j]] = [v[j], v[i]]; return { ...c, videos: v };
    });
    setRawUrls(r => {
      const n = [...r]; [n[i], n[j]] = [n[j], n[i]]; return n;
    });
  };

  const updateVideo = (i: number, key: keyof VideoItem, val: string | boolean) =>
    setConfig(c => { const v = [...c.videos]; v[i] = { ...v[i], [key]: val }; return { ...c, videos: v }; });

  const updateRaw = (i: number, val: string) =>
    setRawUrls(r => { const n = [...r]; n[i] = val; return n; });

  if (!loaded) return (
    <div className="bg-t-card border border-t-border rounded-2xl p-6">
      <div className="h-4 w-40 shimmer rounded mb-4" />
      <div className="h-32 shimmer rounded-xl" />
    </div>
  );

  return (
    <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-t-primary font-semibold text-base">{title}</h2>
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-[#c9a96e]/10 border border-[#c9a96e]/20 text-[#c9a96e] text-[11px] font-medium">
            {badge}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {toast && (
            <span className={`text-xs font-medium px-3 py-1 rounded-lg ${toast === 'Saved!' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
              {toast}
            </span>
          )}
          <button
            onClick={() => setConfig(c => ({ ...c, enabled: !c.enabled }))}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              config.enabled
                ? 'bg-[#c9a96e]/10 text-[#c9a96e] border-[#c9a96e]/30'
                : 'bg-t-surface text-t-muted border-t-border'
            }`}
          >
            {config.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
            {config.enabled ? 'Visible' : 'Hidden'}
          </button>
          <button
            onClick={addVideo}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-t-surface text-t-muted border border-t-border text-xs font-medium hover:text-t-primary hover:border-[#c9a96e]/30 transition-all"
          >
            <Plus size={12} /> Add Video
          </button>
        </div>
      </div>

      {/* Video list */}
      {config.videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-t-faint gap-2 border border-dashed border-t-border/60 rounded-xl">
          <Youtube size={28} className="text-t-border" />
          <p className="text-sm">No videos yet — click &ldquo;Add Video&rdquo;</p>
        </div>
      ) : (
        <div className="space-y-3">
          {config.videos.map((v, i) => {
            const previewId = parseYoutubeId(rawUrls[i] ?? v.youtubeId);
            return (
              <div key={i} className={`rounded-xl border p-4 space-y-3 transition-all ${v.active ? 'border-t-border bg-t-surface' : 'border-t-border/30 bg-t-surface/30 opacity-50'}`}>
                {/* Row controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button disabled={i === 0} onClick={() => moveVideo(i, -1)} className="p-1 rounded text-t-muted hover:text-t-primary disabled:opacity-20 disabled:cursor-not-allowed"><ChevronUp size={13} /></button>
                    <button disabled={i === config.videos.length - 1} onClick={() => moveVideo(i, 1)} className="p-1 rounded text-t-muted hover:text-t-primary disabled:opacity-20 disabled:cursor-not-allowed"><ChevronDown size={13} /></button>
                    <span className="text-xs font-medium ml-1">
                      {i === 0 && v.active
                        ? <span className="text-[#c9a96e]">▶ Shown on site</span>
                        : <span className="text-t-faint">Video #{i + 1}</span>
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateVideo(i, 'active', !v.active)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${v.active ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-t-card text-t-muted border-t-border'}`}
                    >
                      {v.active ? <ToggleRight size={11} /> : <ToggleLeft size={11} />}
                      {v.active ? 'Active' : 'Off'}
                    </button>
                    <button onClick={() => removeVideo(i)} className="p-1.5 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-t-faint uppercase tracking-widest mb-1">Video Title</label>
                    <input
                      value={v.title}
                      onChange={e => updateVideo(i, 'title', e.target.value)}
                      className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/50 transition-colors"
                      placeholder="e.g. Luxury Bathroom Tour"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-t-faint uppercase tracking-widest mb-1 flex items-center gap-1"><Link2 size={9} /> YouTube URL or ID</label>
                    <input
                      value={rawUrls[i] ?? ''}
                      onChange={e => updateRaw(i, e.target.value)}
                      className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/50 font-mono transition-colors"
                      placeholder="https://youtu.be/xxxxx"
                    />
                  </div>
                </div>

                {/* Thumbnail preview */}
                {previewId && previewId.length >= 6 && (
                  <div className="flex items-center gap-3 bg-t-bg border border-t-border/40 rounded-xl p-3">
                    <img
                      src={`https://img.youtube.com/vi/${previewId}/mqdefault.jpg`}
                      alt="thumb"
                      className="w-28 h-16 object-cover rounded-lg border border-t-border flex-shrink-0"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <div className="min-w-0">
                      <p className="text-t-faint text-[10px] uppercase tracking-widest">Thumbnail preview</p>
                      <p className="text-t-muted text-[11px] font-mono mt-0.5 truncate">ID: {previewId}</p>
                      <a href={`https://www.youtube.com/watch?v=${previewId}`} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#c9a96e] text-[11px] hover:underline mt-0.5">
                        <Youtube size={10} className="text-red-500" /> Open on YouTube ↗
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Save */}
      <div className="flex justify-end pt-1">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[#c9a96e] text-white text-sm font-semibold hover:bg-[#b8934d] disabled:opacity-60 transition-all shadow-md shadow-[#c9a96e]/20"
        >
          <Save size={13} /> {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Page
───────────────────────────────────────────── */
export default function VideoSectionPage() {
  const [toast] = useState<ToastState>(null);
  return (
    <AdminShell title="YouTube Videos" toast={toast} setToast={() => {}}>
      <div className="space-y-6 max-w-3xl">
        <VideoCard
          title="Category Section Video"
          badge="Homepage → between Shop by Category & Collection Slider"
          apiEndpoint="/api/admin/category-video-section"
        />
        <VideoCard
          title="FAQ Section Video"
          badge="Homepage → below FAQ section"
          apiEndpoint="/api/admin/video-section"
        />
      </div>
    </AdminShell>
  );
}
