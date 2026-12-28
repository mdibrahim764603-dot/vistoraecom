'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { inp, label } from '../components/ui';

interface FooterLink { text: string; href: string; }
interface FooterConfig {
  productLinks: FooterLink[];
  companyLinks: FooterLink[];
  serviceLinks: FooterLink[];
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  callNumber: string;
  messengerUrl: string;
  showCallButton: boolean;
  showMessengerButton: boolean;
  showWhatsAppButton: boolean;
}

const BLANK: FooterConfig = {
  productLinks: [],
  companyLinks: [],
  serviceLinks: [],
  instagramUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  address: '',
  phone: '',
  email: '',
  whatsappNumber: '',
  callNumber: '',
  messengerUrl: 'https://m.me/',
  showCallButton: true,
  showMessengerButton: true,
  showWhatsAppButton: true,
};

type LinkGroup = 'productLinks' | 'companyLinks' | 'serviceLinks';

export default function FooterPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [config, setConfig] = useState<FooterConfig>(BLANK);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch('/api/admin/footer')
      .then(r => r.json())
      .then(d => { if (d.success) setConfig({ ...BLANK, ...d.data }); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/footer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const d = await res.json();
      if (d.success) {
        window.dispatchEvent(new Event('footer-config-updated'));
        showToast('Footer saved!');
      }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const updateLink = (group: LinkGroup, idx: number, field: 'text' | 'href', val: string) => {
    setConfig(c => {
      const links = [...c[group]];
      links[idx] = { ...links[idx], [field]: val };
      return { ...c, [group]: links };
    });
  };

  const addLink = (group: LinkGroup) => {
    setConfig(c => ({ ...c, [group]: [...c[group], { text: '', href: '#' }] }));
  };

  const removeLink = (group: LinkGroup, idx: number) => {
    setConfig(c => ({ ...c, [group]: c[group].filter((_, i) => i !== idx) }));
  };

  const LinkGroupEditor = ({ group, title }: { group: LinkGroup; title: string }) => (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-t-primary font-medium text-sm">{title}</h4>
        <button
          onClick={() => addLink(group)}
          className="flex items-center gap-1 text-[#c9a96e] text-xs hover:opacity-80 transition-opacity"
        >
          <Plus size={13} /> Add Link
        </button>
      </div>
      <div className="space-y-2">
        {config[group].map((lnk, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              value={lnk.text}
              onChange={e => updateLink(group, i, 'text', e.target.value)}
              className={inp + ' flex-1'}
              placeholder="Link text"
            />
            <input
              value={lnk.href}
              onChange={e => updateLink(group, i, 'href', e.target.value)}
              className={inp + ' flex-1'}
              placeholder="URL or /path"
            />
            <button
              onClick={() => removeLink(group, i)}
              className="text-t-faint hover:text-red-400 transition-colors p-1 flex-shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {config[group].length === 0 && (
          <p className="text-t-faint text-xs italic">No links yet — click Add Link</p>
        )}
      </div>
    </div>
  );

  return (
    <AdminShell title="Footer" toast={toast} setToast={setToast}>
      {loading ? (
        <div className="space-y-4">{[...Array(6)].map((_, i) => <div key={i} className="h-10 shimmer rounded-lg" />)}</div>
      ) : (
        <div className="space-y-10 max-w-3xl">

          {/* Contact Info */}
          <section>
            <h3 className="text-t-primary font-semibold mb-4 pb-2 border-b border-t-border">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={label}>Address</label>
                <input value={config.address} onChange={e => setConfig(c => ({ ...c, address: e.target.value }))} className={inp} />
              </div>
              <div>
                <label className={label}>Phone</label>
                <input value={config.phone} onChange={e => setConfig(c => ({ ...c, phone: e.target.value }))} className={inp} placeholder="+880 1711-000000" />
              </div>
              <div>
                <label className={label}>Email</label>
                <input value={config.email} onChange={e => setConfig(c => ({ ...c, email: e.target.value }))} className={inp} placeholder="info@vistora.com.bd" />
              </div>
              <div>
                <label className={label}>WhatsApp Number (with country code)</label>
                <input value={config.whatsappNumber} onChange={e => setConfig(c => ({ ...c, whatsappNumber: e.target.value }))} className={inp} placeholder="8801711000000" />
              </div>
              <div>
                <label className={label}>Call Now Number</label>
                <input value={config.callNumber} onChange={e => setConfig(c => ({ ...c, callNumber: e.target.value }))} className={inp} placeholder="+880 1711-000000" />
              </div>
            </div>
          </section>

          {/* Floating Contact Buttons */}
          <section>
            <h3 className="text-t-primary font-semibold mb-2 pb-2 border-b border-t-border">Sticky Contact Buttons</h3>
            <p className="text-t-muted text-xs leading-relaxed mb-4">
              These shortcuts stay fixed on public pages. Phone uses Call Now Number, then Phone; WhatsApp uses its number, then Call Now Number, then Phone.
            </p>
            <div className="mb-5">
              <label className={label}>Messenger URL</label>
              <input
                value={config.messengerUrl}
                onChange={e => setConfig(c => ({ ...c, messengerUrl: e.target.value }))}
                className={inp}
                placeholder="https://m.me/your-page"
                type="url"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-t-border bg-t-card p-4 cursor-pointer">
                <span>
                  <span className="block text-t-primary text-sm font-medium">Phone</span>
                  <span className="block text-t-muted text-xs mt-1">Show call button</span>
                </span>
                <input
                  type="checkbox"
                  checked={config.showCallButton}
                  onChange={e => setConfig(c => ({ ...c, showCallButton: e.target.checked }))}
                  className="h-4 w-4 accent-[#c9a96e]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-t-border bg-t-card p-4 cursor-pointer">
                <span>
                  <span className="block text-t-primary text-sm font-medium">Messenger</span>
                  <span className="block text-t-muted text-xs mt-1">Show chat button</span>
                </span>
                <input
                  type="checkbox"
                  checked={config.showMessengerButton}
                  onChange={e => setConfig(c => ({ ...c, showMessengerButton: e.target.checked }))}
                  className="h-4 w-4 accent-[#c9a96e]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-t-border bg-t-card p-4 cursor-pointer">
                <span>
                  <span className="block text-t-primary text-sm font-medium">WhatsApp</span>
                  <span className="block text-t-muted text-xs mt-1">Show chat button</span>
                </span>
                <input
                  type="checkbox"
                  checked={config.showWhatsAppButton}
                  onChange={e => setConfig(c => ({ ...c, showWhatsAppButton: e.target.checked }))}
                  className="h-4 w-4 accent-[#c9a96e]"
                />
              </label>
            </div>
          </section>

          {/* Social Links */}
          <section>
            <h3 className="text-t-primary font-semibold mb-4 pb-2 border-b border-t-border">Social Media Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={label}>Instagram URL</label>
                <input value={config.instagramUrl} onChange={e => setConfig(c => ({ ...c, instagramUrl: e.target.value }))} className={inp} placeholder="https://instagram.com/..." />
              </div>
              <div>
                <label className={label}>Facebook URL</label>
                <input value={config.facebookUrl} onChange={e => setConfig(c => ({ ...c, facebookUrl: e.target.value }))} className={inp} placeholder="https://facebook.com/..." />
              </div>
              <div>
                <label className={label}>YouTube URL</label>
                <input value={config.youtubeUrl} onChange={e => setConfig(c => ({ ...c, youtubeUrl: e.target.value }))} className={inp} placeholder="https://youtube.com/..." />
              </div>
            </div>
          </section>

          {/* Footer Links */}
          <section>
            <h3 className="text-t-primary font-semibold mb-4 pb-2 border-b border-t-border">Footer Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <LinkGroupEditor group="productLinks" title="Products" />
              <LinkGroupEditor group="companyLinks" title="Company" />
              <LinkGroupEditor group="serviceLinks" title="Services" />
            </div>
          </section>

          <button
            onClick={save}
            disabled={saving}
            className="btn-gold px-8 py-3 rounded-xl text-sm"
          >
            {saving ? 'Saving…' : 'Save Footer'}
          </button>
        </div>
      )}
    </AdminShell>
  );
}
