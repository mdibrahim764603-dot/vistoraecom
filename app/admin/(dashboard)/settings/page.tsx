'use client';

import { useEffect, useState } from 'react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { inp, label } from '../components/ui';

interface Settings {
  pixelId: string;
  enabled: boolean;
  testEventCode: string;
}

const EMPTY: Settings = { pixelId: '', enabled: false, testEventCode: '' };

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(EMPTY);
  const [tokenConfigured, setTokenConfigured] = useState(false);
  const [capiToken, setCapiToken] = useState('');
  const [removeCapiToken, setRemoveCapiToken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(response => response.json())
      .then(result => {
        if (result.success) {
          setSettings(result.data);
          setTokenConfigured(Boolean(result.capiTokenConfigured));
        }
      })
      .catch(() => setToast({ msg: 'Could not load settings.', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...settings, capiToken, removeCapiToken }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not save settings.');
      setSettings(result.data);
      setTokenConfigured(Boolean(result.capiTokenConfigured));
      setCapiToken('');
      setRemoveCapiToken(false);
      setToast({ msg: 'Settings saved.', type: 'success' });
    } catch (error) {
      setToast({ msg: error instanceof Error ? error.message : 'Could not save settings.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Settings" toast={toast} setToast={setToast}>
      {loading ? <div className="h-40 shimmer rounded-xl" /> : (
        <div className="max-w-3xl space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-t-primary">Facebook Pixel & Conversions API</h2>
            <p className="text-t-muted text-sm mt-1">
              Configure browser Pixel events and server-side Conversions API events.
            </p>
          </div>

          <section className="bg-t-card border border-t-border rounded-2xl p-5 md:p-7 space-y-5">
            <div>
              <label className={label} htmlFor="pixel-id">Meta Pixel ID</label>
              <input
                id="pixel-id"
                inputMode="numeric"
                autoComplete="off"
                value={settings.pixelId}
                onChange={event => setSettings(current => ({ ...current, pixelId: event.target.value.replace(/\D/g, '') }))}
                className={inp}
                placeholder="Example: 123456789012345"
              />
              <p className="text-t-faint text-xs mt-1.5">The Pixel starts tracking when enabled and a valid ID is saved.</p>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                disabled={!settings.pixelId}
                onChange={event => setSettings(current => ({ ...current, enabled: event.target.checked }))}
                className="mt-0.5 accent-[#c9a96e]"
              />
              <span>
                <span className="block text-sm text-t-primary">Enable Facebook tracking</span>
                <span className="block text-xs text-t-faint mt-1">Sends PageView, ViewContent, AddToCart, InitiateCheckout, and Purchase events.</span>
              </span>
            </label>

            <div>
              <label className={label} htmlFor="test-event-code">CAPI Test Event Code (optional)</label>
              <input
                id="test-event-code"
                autoComplete="off"
                value={settings.testEventCode}
                onChange={event => setSettings(current => ({ ...current, testEventCode: event.target.value }))}
                className={inp}
                placeholder="From Meta Events Manager → Test Events"
              />
              <p className="text-t-faint text-xs mt-1.5">Clear this after testing to send events to normal reporting.</p>
            </div>

            <div className="rounded-xl border border-t-border bg-t-bg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-t-primary">CAPI Access Token</h3>
                <span className={`text-xs ${tokenConfigured ? 'text-green-400' : 'text-amber-400'}`}>
                  {tokenConfigured ? 'Saved encrypted' : 'Not saved'}
                </span>
              </div>
              <label className={`${label} mt-4`} htmlFor="capi-token">Enter or replace token</label>
              <input
                id="capi-token"
                type="password"
                autoComplete="new-password"
                value={capiToken}
                onChange={event => setCapiToken(event.target.value)}
                className={inp}
                placeholder={tokenConfigured ? 'Saved token stays hidden' : 'Paste your Meta CAPI token'}
              />
              <p className="text-xs text-t-muted mt-2">
                The token is encrypted before it is stored in MongoDB and is never returned by the API.
                Encryption uses the project&apos;s <code className="text-t-secondary">SESSION_SECRET</code>; changing that secret means you must enter the CAPI token again.
              </p>
              {tokenConfigured && (
                <label className="flex items-center gap-2 text-xs text-t-muted mt-3 cursor-pointer">
                  <input type="checkbox" checked={removeCapiToken} onChange={event => setRemoveCapiToken(event.target.checked)} />
                  Remove saved CAPI token
                </label>
              )}
            </div>

            <p className="text-xs text-t-faint leading-relaxed">
              Meta receives page URLs, event details, browser identifiers, and hashed checkout phone numbers for Purchase matching.
              Make sure your privacy notice explains this tracking.
            </p>

            <button onClick={save} disabled={saving} className="btn-gold px-7 py-3 rounded-xl text-sm disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </section>
        </div>
      )}
    </AdminShell>
  );
}
