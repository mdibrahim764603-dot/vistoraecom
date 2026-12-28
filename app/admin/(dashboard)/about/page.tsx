'use client';
import { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { ImgUpload, inp, label } from '../components/ui';

interface AboutData {
  heroImage:       string;
  heroTitle:       string;
  heroDescription: string;
  image:           string;
  statNumber:      string;
  statLabel:       string;
  heading1:        string;
  heading2:        string;
  description1:    string;
  description2:    string;
  points:          string[];
  mapEmbedUrl:     string;
}

const DEFAULTS: AboutData = {
  heroImage:       'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1600&q=80',
  heroTitle:       'About VISTORA',
  heroDescription: "Bangladesh's premier destination for luxury sanitaryware since 2009.",
  image:           'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=900&q=85',
  statNumber:      '12+',
  statLabel:       'Years of Trust',
  heading1:        "Bangladesh's Most",
  heading2:        'Trusted Premium Sanitaryware Brand',
  description1:    '',
  description2:    '',
  points:          [],
  mapEmbedUrl:     '',
};

export default function AboutAdminPage() {
  const [toast, setToast]     = useState<ToastState>(null);
  const [data, setData]       = useState<AboutData>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [newPoint, setNewPoint] = useState('');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch('/api/admin/about')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) setData({ ...DEFAULTS, ...d.data });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/about', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const d = await res.json();
      if (d.success) showToast('About Us saved!');
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const addPoint = () => {
    if (!newPoint.trim()) return;
    setData(d => ({ ...d, points: [...d.points, newPoint.trim()] }));
    setNewPoint('');
  };

  const removePoint = (i: number) => {
    setData(d => ({ ...d, points: d.points.filter((_, idx) => idx !== i) }));
  };

  if (loading) {
    return (
      <AdminShell title="About Us" toast={toast} setToast={setToast}>
        <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-12 shimmer rounded-xl" />)}</div>
      </AdminShell>
    );
  }

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-t-card border border-t-border rounded-2xl p-6">
      <p className="text-t-primary font-medium mb-4 flex items-center gap-2">
        <BookOpen size={15} className="text-[#c9a96e]" /> {title}
      </p>
      {children}
    </div>
  );

  return (
    <AdminShell title="About Us" toast={toast} setToast={setToast}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-t-primary">About Us Page</h2>
          <p className="text-t-muted text-xs mt-1">All edits appear live on the About Us page.</p>
        </div>
        <button onClick={save} disabled={saving} className="btn-gold text-xs px-6 py-2.5">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">

        {/* Hero Banner */}
        <Section title="Hero Banner">
          <div className="space-y-4">
            <ImgUpload value={data.heroImage} onChange={url => setData(d => ({ ...d, heroImage: url }))} label="Hero Background Image" />
            <div>
              <label className={label}>Page Description (shown under title)</label>
              <textarea rows={2} value={data.heroDescription} onChange={e => setData(d => ({ ...d, heroDescription: e.target.value }))} className={inp} />
            </div>
          </div>
        </Section>

        {/* Stat Badge */}
        <Section title="Stat Badge">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Number / Value</label>
              <input value={data.statNumber} onChange={e => setData(d => ({ ...d, statNumber: e.target.value }))} className={inp} placeholder="12+" />
            </div>
            <div>
              <label className={label}>Label</label>
              <input value={data.statLabel} onChange={e => setData(d => ({ ...d, statLabel: e.target.value }))} className={inp} placeholder="Years of Trust" />
            </div>
          </div>
        </Section>

        </div>

        <div className="space-y-6">
        {/* Who We Are */}
        <Section title="Who We Are Section">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className={label}>Heading Line 1 (light text)</label>
                <input value={data.heading1} onChange={e => setData(d => ({ ...d, heading1: e.target.value }))} className={inp} placeholder="Bangladesh's Most" />
              </div>
              <div>
                <label className={label}>Heading Line 2 (gold bold)</label>
                <input value={data.heading2} onChange={e => setData(d => ({ ...d, heading2: e.target.value }))} className={inp} placeholder="Trusted Premium Sanitaryware Brand" />
              </div>
            </div>
            <div>
              <label className={label}>Paragraph 1</label>
              <textarea rows={3} value={data.description1} onChange={e => setData(d => ({ ...d, description1: e.target.value }))} className={inp} />
            </div>
            <div>
              <label className={label}>Paragraph 2</label>
              <textarea rows={3} value={data.description2} onChange={e => setData(d => ({ ...d, description2: e.target.value }))} className={inp} />
            </div>
            <ImgUpload value={data.image} onChange={url => setData(d => ({ ...d, image: url }))} label="Section Image (right side)" />
          </div>
        </Section>

        {/* Bullet Points */}
        <Section title="Bullet Points (checkmarks)">
          <div className="space-y-2 mb-4">
            {data.points.map((pt, i) => (
              <div key={i} className="flex items-center gap-3 bg-t-elevated px-4 py-2.5 rounded-lg">
                <span className="text-[#c9a96e] text-xs">✓</span>
                <span className="flex-1 text-t-secondary text-sm">{pt}</span>
                <button onClick={() => removePoint(i)} className="text-t-muted hover:text-red-400 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            {data.points.length === 0 && (
              <p className="text-t-faint text-xs text-center py-4">No bullet points. Add one below.</p>
            )}
          </div>
          <div className="flex gap-2">
            <input
              value={newPoint}
              onChange={e => setNewPoint(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addPoint()}
              className={`${inp} flex-1`}
              placeholder="Add a bullet point…"
            />
            <button onClick={addPoint} className="btn-gold px-4 py-2 text-xs flex items-center gap-1">
              <Plus size={13} /> Add
            </button>
          </div>
        </Section>
        </div>
      </div>

      {/* Contact & Map */}
      <Section title="Contact & Google Map">
          <div className="space-y-4">
            <p className="text-t-muted text-xs">Contact information (address, phone, email) is managed in the <strong className="text-t-secondary">Footer</strong> settings.</p>
            <div>
              <label className={label}>Google Maps Embed URL</label>
              <input
                value={data.mapEmbedUrl}
                onChange={e => setData(d => ({ ...d, mapEmbedUrl: e.target.value }))}
                className={inp}
                placeholder="https://www.google.com/maps/embed?pb=..."
              />
              <p className="text-t-faint text-xs mt-1.5">Go to Google Maps → Share → Embed a map → copy the src URL from the iframe code.</p>
            </div>
            {data.mapEmbedUrl && (
              <div className="rounded-xl overflow-hidden border border-t-border h-48">
                <iframe src={data.mapEmbedUrl} width="100%" height="100%" style={{ border: 0 }} loading="lazy" />
              </div>
            )}
          </div>
      </Section>

      <div className="flex justify-end pb-8 pt-6">
        <button onClick={save} disabled={saving} className="btn-gold px-8 py-3 text-sm">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </AdminShell>
  );
}
