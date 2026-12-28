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
  } catch { /* not a url */ }
  return s;
}

const DEFAULT_CONFIG: Config = {
  enabled: true,
  videos: [],
};

export default function CategoryVideoSectionPage() {
  const [toast, setToast]   = useState<ToastState>(null);
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [rawUrls, setRawUrls] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/admin/category-video-section')
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setConfig({ enabled: d.data.enabled, videos: d.data.videos });
          setRawUrls(d.data.videos.map((v: VideoItem) => v.youtubeId));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  /* ── save ── */
  const save = async () => {
    setSaving(true);
    const resolved = {
      ...config,
      videos: config.videos.map((v, i) => ({
        ...v,
        youtubeId: parseYoutubeId(rawUrls[i] ?? v.youtubeId),
      })),
    };
    const res  = await fetch('/api/admin/category-video-section', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resolved),
    });
    const data = await res.json();
    setSaving(false);
    if (data.success) {
      setConfig({ enabled: data.data.enabled, videos: data.data.videos });
      setRawUrls(data.data.videos.map((v: VideoItem) => v.youtubeId));
      setToast({ msg: 'Saved successfully', type: 'success' });
    } else {
      setToast({ msg: data.message || 'Save failed', type: 'error' });
    }
  };

  /* ── video helpers ── */
  const addVideo = () => {
    if (config.videos.length >= 2) {
      setToast({ msg: 'Maximum 2 videos allowed', type: 'error' });
      return;
    }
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
      const v = [...c.videos];
      [v[i], v[j]] = [v[j], v[i]];
      return { ...c, videos: v };
    });
    setRawUrls(r => {
      const n = [...r];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  };

  const updateVideo = (i: number, key: keyof VideoItem, val: string | boolean) =>
    setConfig(c => {
      const v = [...c.videos];
      v[i] = { ...v[i], [key]: val };
      return { ...c, videos: v };
    });

  const updateRaw = (i: number, val: string) =>
    setRawUrls(r => { const n = [...r]; n[i] = val; return n; });

  /* ── render ── */
  if (loading) return (
    <AdminShell title="YouTube Videos" toast={toast} setToast={setToast}>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminShell>
  );

  return (
    <AdminShell title="YouTube Videos" toast={toast} setToast={setToast}>
      <div className="space-y-6 max-w-3xl">

        {/* Location badge */}
        <div className="flex items-center gap-2 px-4 py-2.5 bg-[#c9a96e]/8 border border-[#c9a96e]/20 rounded-xl w-fit">
          <Youtube size={14} className="text-[#c9a96e]" />
          <span className="text-[#c9a96e] text-xs font-medium">
            Appears on homepage — <strong>between Shop by Category &amp; Collection Slider</strong>
          </span>
        </div>

        {/* Visibility toggle */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-t-primary font-semibold">Section Visibility</h2>
              <p className="text-t-faint text-xs mt-0.5">Toggle this video section on / off.</p>
            </div>
            <button
              onClick={() => setConfig(c => ({ ...c, enabled: !c.enabled }))}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                config.enabled
                  ? 'bg-[#c9a96e]/10 text-[#c9a96e] border-[#c9a96e]/30'
                  : 'bg-t-surface text-t-muted border-t-border'
              }`}
            >
              {config.enabled ? <Eye size={15} /> : <EyeOff size={15} />}
              {config.enabled ? 'Visible' : 'Hidden'}
            </button>
          </div>
        </div>

        {/* Video list */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-t-primary font-semibold flex items-center gap-2">
                <Youtube size={16} className="text-red-500" /> Videos
              </h2>
              <p className="text-t-faint text-xs mt-0.5">
                Up to <span className="text-[#c9a96e] font-semibold">2 active videos</span> are displayed side-by-side on the homepage.
              </p>
            </div>
            {config.videos.length < 2 && (
              <button
                onClick={addVideo}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/30 text-sm font-medium hover:bg-[#c9a96e]/20 transition-all"
              >
                <Plus size={14} /> Add Video
              </button>
            )}
          </div>

          {config.videos.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-t-faint gap-3">
              <Youtube size={36} className="text-t-border" />
              <p className="text-sm">No videos yet — click &ldquo;Add Video&rdquo; to get started.</p>
            </div>
          )}

          <div className="space-y-3">
            {config.videos.map((v, i) => {
              const previewId = parseYoutubeId(rawUrls[i] ?? v.youtubeId);
              const isFirst   = i === 0;
              const isLast    = i === config.videos.length - 1;

              return (
                <div
                  key={i}
                  className={`rounded-xl border p-4 space-y-3 transition-all ${
                    v.active
                      ? 'border-t-border bg-t-surface'
                      : 'border-t-border/30 bg-t-surface/40 opacity-55'
                  }`}
                >
                  {/* Row header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={isFirst}
                        onClick={() => moveVideo(i, -1)}
                        className="p-1 rounded-lg text-t-muted hover:text-t-primary hover:bg-t-card disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                        title="Move up"
                      >
                        <ChevronUp size={14} />
                      </button>
                      <button
                        disabled={isLast}
                        onClick={() => moveVideo(i, 1)}
                        className="p-1 rounded-lg text-t-muted hover:text-t-primary hover:bg-t-card disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                        title="Move down"
                      >
                        <ChevronDown size={14} />
                      </button>
                      <span className="text-t-faint text-xs font-medium ml-1">
                        <span className="text-[#c9a96e] font-semibold">Video {i + 1}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateVideo(i, 'active', !v.active)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                          v.active
                            ? 'bg-green-500/10 text-green-400 border-green-500/25'
                            : 'bg-t-card text-t-muted border-t-border'
                        }`}
                      >
                        {v.active ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                        {v.active ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        onClick={() => removeVideo(i)}
                        className="p-1.5 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Remove video"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-1">
                        Video Title
                      </label>
                      <input
                        value={v.title}
                        onChange={e => updateVideo(i, 'title', e.target.value)}
                        className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 transition-colors"
                        placeholder="e.g. Explore Our Bathroom Collection"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-t-faint uppercase tracking-widest mb-1 flex items-center gap-1">
                        <Link2 size={10} /> YouTube URL or Video ID
                      </label>
                      <input
                        value={rawUrls[i] ?? ''}
                        onChange={e => updateRaw(i, e.target.value)}
                        className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 font-mono transition-colors"
                        placeholder="https://youtu.be/xxxxx  or  dQw4w9WgXcQ"
                      />
                    </div>
                  </div>

                  {/* Thumbnail preview */}
                  {previewId && previewId.length >= 6 && (
                    <div className="flex items-start gap-3 pt-1 rounded-xl bg-t-bg border border-t-border/40 p-3">
                      <img
                        src={`https://img.youtube.com/vi/${previewId}/mqdefault.jpg`}
                        alt="thumbnail"
                        className="w-32 h-[72px] object-cover rounded-lg border border-t-border flex-shrink-0"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-t-faint text-[11px] font-medium uppercase tracking-widest">Thumbnail preview</p>
                        <p className="text-t-muted text-[11px] font-mono mt-1 truncate">ID: {previewId}</p>
                        <a
                          href={`https://www.youtube.com/watch?v=${previewId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#c9a96e] text-[11px] hover:underline mt-1"
                        >
                          <Youtube size={11} className="text-red-500" />
                          Open on YouTube ↗
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end pb-4">
          <button
            onClick={save}
            disabled={saving}
            className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-[#c9a96e] text-white text-sm font-semibold hover:bg-[#b8934d] disabled:opacity-60 transition-all shadow-lg shadow-[#c9a96e]/20"
          >
            <Save size={14} />
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </AdminShell>
  );
}
