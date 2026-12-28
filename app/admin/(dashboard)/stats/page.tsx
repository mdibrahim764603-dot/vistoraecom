'use client';
import { useEffect, useState } from 'react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Plus, Trash2, Save, ToggleLeft, ToggleRight } from 'lucide-react';
import { ImgUpload } from '../components/ui';

interface StatItem { value: number; suffix: string; label: string; }
interface Config { enabled: boolean; backgroundImage: string; stats: StatItem[]; }

export default function StatsPage() {
  const [toast, setToast]     = useState<ToastState>(null);
  const [config, setConfig]   = useState<Config>({ enabled: true, backgroundImage: '', stats: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    fetch('/api/admin/stats-config')
      .then(r => r.json())
      .then(d => { if (d.success) setConfig(d.data); })
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    const res  = await fetch('/api/admin/stats-config', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
    const data = await res.json();
    setSaving(false);
    if (data.success) { setConfig(data.data); setToast({ msg: 'Saved', type: 'success' }); }
    else setToast({ msg: data.message || 'Failed', type: 'error' });
  };

  const addStat = () => setConfig(c => ({ ...c, stats: [...c.stats, { value: 0, suffix: '+', label: '' }] }));
  const removeStat = (i: number) => setConfig(c => ({ ...c, stats: c.stats.filter((_, idx) => idx !== i) }));
  const updateStat = (i: number, key: keyof StatItem, val: string | number) =>
    setConfig(c => { const stats = [...c.stats]; stats[i] = { ...stats[i], [key]: val }; return { ...c, stats }; });

  if (loading) return (
    <AdminShell title="Stats Section" toast={toast} setToast={setToast}>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminShell>
  );

  return (
    <AdminShell title="Stats Section" toast={toast} setToast={setToast}>
      <div className="space-y-6 max-w-2xl">

        {/* Toggle + bg */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-t-primary font-semibold">Section Visibility</h2>
              <p className="text-t-faint text-xs mt-0.5">Show or hide the stats counter section.</p>
            </div>
            <button
              onClick={() => setConfig(c => ({ ...c, enabled: !c.enabled }))}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${config.enabled ? 'bg-[#c9a96e]/10 text-[#c9a96e] border-[#c9a96e]/30' : 'bg-t-surface text-t-muted border-t-border'}`}
            >
              {config.enabled ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
              {config.enabled ? 'Visible' : 'Hidden'}
            </button>
          </div>

          <div>
            <ImgUpload
              value={config.backgroundImage}
              onChange={backgroundImage => setConfig(c => ({ ...c, backgroundImage }))}
              label="Background Image"
            />
            <p className="text-t-faint text-xs mt-2">Upload an image, then save the Stats section to publish it.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-t-primary font-semibold">Counter Items</h2>
            <button onClick={addStat} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/30 text-sm font-medium hover:bg-[#c9a96e]/20 transition-all">
              <Plus size={15} /> Add Stat
            </button>
          </div>

          {config.stats.length === 0 && <p className="text-center text-t-faint text-sm py-6">No stats yet.</p>}

          <div className="space-y-3">
            {config.stats.map((stat, i) => (
              <div key={i} className="bg-t-surface border border-t-border rounded-xl p-4">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-t-faint text-xs">Stat #{i + 1}</span>
                  <button onClick={() => removeStat(i)} className="p-1 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-t-faint mb-1">Number</label>
                    <input
                      type="number" value={stat.value}
                      onChange={e => updateStat(i, 'value', Number(e.target.value))}
                      className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-t-faint mb-1">Suffix</label>
                    <input
                      value={stat.suffix}
                      onChange={e => updateStat(i, 'suffix', e.target.value)}
                      className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60"
                      placeholder="+ or %"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-t-faint mb-1">Label</label>
                    <input
                      value={stat.label}
                      onChange={e => updateStat(i, 'label', e.target.value)}
                      className="w-full bg-t-bg border border-t-border rounded-xl px-3 py-2 text-t-primary text-sm focus:outline-none focus:border-[#c9a96e]/60"
                      placeholder="Happy Customers"
                    />
                  </div>
                </div>
                <div className="mt-3 p-3 bg-black/20 rounded-xl text-center">
                  <p className="text-[#c9a96e] text-2xl font-bold">{stat.value >= 1000 ? (stat.value >= 10000 ? Math.floor(stat.value / 1000) + 'K' : stat.value.toLocaleString()) : stat.value}{stat.suffix}</p>
                  <p className="text-white/60 text-xs mt-0.5">{stat.label}</p>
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
