'use client';
import { useEffect, useState } from 'react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Plus, Trash2, Save, ToggleLeft, ToggleRight } from 'lucide-react';

interface ServiceItem { iconName: string; title: string; desc: string; color: string; active: boolean; }
interface Config { enabled: boolean; tagline: string; heading: string; subheading: string; services: ServiceItem[]; }

const ICON_OPTIONS = ['Ruler','Truck','Wrench','HeartHandshake','Shield','Clock','Star','Zap','Globe','Phone','Award','Package'];
const COLOR_OPTIONS = [
  { value: 'gold',   label: 'Gold' },
  { value: 'blue',   label: 'Blue' },
  { value: 'purple', label: 'Purple' },
  { value: 'green',  label: 'Green' },
  { value: 'red',    label: 'Red' },
  { value: 'orange', label: 'Orange' },
  { value: 'pink',   label: 'Pink' },
  { value: 'teal',   label: 'Teal' },
];

const COLOR_PREVIEW: Record<string, string> = {
  gold: 'bg-yellow-500', blue: 'bg-blue-500', purple: 'bg-purple-500',
  green: 'bg-green-500', red: 'bg-red-500', orange: 'bg-orange-500',
  pink: 'bg-pink-500', teal: 'bg-teal-500',
};

export default function ServicesPage() {
  const [toast, setToast]     = useState<ToastState>(null);
  const [config, setConfig]   = useState<Config>({ enabled: true, tagline: '', heading: '', subheading: '', services: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    fetch('/api/admin/services-config')
      .then(r => r.json())
      .then(d => { if (d.success) setConfig(d.data); })
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    const res  = await fetch('/api/admin/services-config', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
    const data = await res.json();
    setSaving(false);
    if (data.success) { setConfig(data.data); setToast({ msg: 'Saved', type: 'success' }); }
    else setToast({ msg: data.message || 'Failed', type: 'error' });
  };

  const addService = () =>
    setConfig(c => ({ ...c, services: [...c.services, { iconName: 'Shield', title: '', desc: '', color: 'gold', active: true }] }));

  const removeService = (i: number) => setConfig(c => ({ ...c, services: c.services.filter((_, idx) => idx !== i) }));

  const update = (i: number, key: keyof ServiceItem, val: string | boolean) =>
    setConfig(c => { const s = [...c.services]; s[i] = { ...s[i], [key]: val }; return { ...c, services: s }; });

  if (loading) return (
    <AdminShell title="Services Section" toast={toast} setToast={setToast}>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminShell>
  );

  return (
    <AdminShell title="Services Section" toast={toast} setToast={setToast}>
      <div className="space-y-6 max-w-3xl">

        {/* Toggle + headings */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-t-primary font-semibold">Section Visibility</h2>
              <p className="text-t-faint text-xs mt-0.5">Show or hide the services section on the homepage.</p>
            </div>
            <button
              onClick={() => setConfig(c => ({ ...c, enabled: !c.enabled }))}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${config.enabled ? 'bg-[#c9a96e]/10 text-[#c9a96e] border-[#c9a96e]/30' : 'bg-t-surface text-t-muted border-t-border'}`}
            >
              {config.enabled ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
              {config.enabled ? 'Visible' : 'Hidden'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-t-faint mb-1.5 font-medium uppercase tracking-wide">Tagline</label>
              <input value={config.tagline} onChange={e => setConfig(c => ({ ...c, tagline: e.target.value }))}
                className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60" placeholder="Why VISTORA" />
            </div>
            <div>
              <label className="block text-xs text-t-faint mb-1.5 font-medium uppercase tracking-wide">Heading</label>
              <input value={config.heading} onChange={e => setConfig(c => ({ ...c, heading: e.target.value }))}
                className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60" placeholder="Our Services" />
            </div>
            <div>
              <label className="block text-xs text-t-faint mb-1.5 font-medium uppercase tracking-wide">Subheading</label>
              <input value={config.subheading} onChange={e => setConfig(c => ({ ...c, subheading: e.target.value }))}
                className="w-full bg-t-surface border border-t-border rounded-xl px-4 py-2.5 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60" placeholder="Beyond products…" />
            </div>
          </div>
        </div>

        {/* Services list */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-t-primary font-semibold">Service Cards</h2>
            <button onClick={addService} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/30 text-sm font-medium hover:bg-[#c9a96e]/20 transition-all">
              <Plus size={15} /> Add Service
            </button>
          </div>

          {config.services.length === 0 && <p className="text-center text-t-faint text-sm py-6">No services yet.</p>}

          <div className="space-y-4">
            {config.services.map((svc, i) => (
              <div key={i} className={`rounded-xl border p-4 space-y-3 transition-all ${svc.active ? 'border-t-border bg-t-surface' : 'border-t-border/40 bg-t-surface/40 opacity-60'}`}>
                <div className="flex items-center justify-between">
                  <span className="text-t-faint text-xs">Service #{i + 1}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => update(i, 'active', !svc.active)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border transition-all ${svc.active ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-t-card text-t-muted border-t-border'}`}
                    >
                      {svc.active ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                      {svc.active ? 'Active' : 'Hidden'}
                    </button>
                    <button onClick={() => removeService(i)} className="p-1.5 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-t-faint mb-1">Title</label>
                    <input value={svc.title} onChange={e => update(i, 'title', e.target.value)}
                      className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60" placeholder="Service title" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-t-faint mb-1">Icon</label>
                      <select value={svc.iconName} onChange={e => update(i, 'iconName', e.target.value)}
                        className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60">
                        {ICON_OPTIONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-t-faint mb-1">Color</label>
                      <select value={svc.color} onChange={e => update(i, 'color', e.target.value)}
                        className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60">
                        {COLOR_OPTIONS.map(co => <option key={co.value} value={co.value}>{co.label}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-t-faint mb-1">Description</label>
                  <textarea value={svc.desc} onChange={e => update(i, 'desc', e.target.value)} rows={2}
                    className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60 resize-none"
                    placeholder="Short description of this service…" />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <div className={`w-3 h-3 rounded-full ${COLOR_PREVIEW[svc.color] ?? 'bg-gray-500'}`} />
                  <span className="text-t-faint text-xs">{svc.iconName} · {svc.color}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={save} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#c9a96e] text-white text-sm font-semibold hover:bg-[#b8934d] disabled:opacity-60 transition-all shadow-lg">
            <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </AdminShell>
  );
}
