'use client';
import { useState, useEffect } from 'react';
import { HelpCircle, Plus, Pencil, Trash2, X } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';
import { Confirm, inp, label } from '../components/ui';

interface FAQ {
  _id: string;
  question: string;
  answer: string;
  order: number;
  active: boolean;
}

export default function FAQPage() {
  const [toast, setToast]     = useState<ToastState>(null);
  const [faqs, setFaqs]       = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<FAQ> | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [saving, setSaving]   = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/admin/faq')
      .then(r => r.json())
      .then(d => { setFaqs(d.data || []); setLoading(false); });
  };
  useEffect(load, []);

  const blank: Partial<FAQ> = { question: '', answer: '', order: faqs.length, active: true };

  const save = async () => {
    if (!form?.question?.trim() || !form?.answer?.trim()) {
      showToast('Question and answer are required', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!form._id;
      const res = await fetch(
        isEdit ? `/api/admin/faq/${form._id}` : '/api/admin/faq',
        { method: isEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }
      );
      const d = await res.json();
      if (d.success) { showToast(isEdit ? 'Updated!' : 'Created!'); setForm(null); load(); }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setSaving(false);
  };

  const del = async (id: string) => {
    const res = await fetch(`/api/admin/faq/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (d.success) { showToast('Deleted'); load(); } else showToast('Error', 'error');
    setConfirm(null);
  };

  return (
    <AdminShell title="FAQ" toast={toast} setToast={setToast}>
      {confirm && <Confirm msg="Delete this FAQ item?" onYes={() => del(confirm)} onNo={() => setConfirm(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-t-primary">
          FAQ <span className="text-t-faint text-base">({faqs.length})</span>
        </h2>
        <button onClick={() => setForm(blank)} className="flex items-center gap-2 btn-gold text-xs px-5 py-2.5">
          <Plus size={14} /> Add Question
        </button>
      </div>

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 bg-black/80 z-40 overflow-y-auto p-4 flex items-start justify-center">
          <div className="bg-t-elevated border border-t-border rounded-2xl p-6 w-full max-w-lg my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-t-primary font-semibold">{form._id ? 'Edit Question' : 'New Question'}</h3>
              <button onClick={() => setForm(null)} className="text-t-muted hover:text-t-primary"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={label}>Question *</label>
                <input
                  value={form.question || ''}
                  onChange={e => setForm(f => ({ ...f!, question: e.target.value }))}
                  className={inp}
                  placeholder="What brands does VISTORA carry?"
                />
              </div>
              <div>
                <label className={label}>Answer *</label>
                <textarea
                  rows={4}
                  value={form.answer || ''}
                  onChange={e => setForm(f => ({ ...f!, answer: e.target.value }))}
                  className={inp}
                  placeholder="Write the answer here…"
                />
              </div>
              <div>
                <label className={label}>Order</label>
                <input
                  type="number"
                  value={form.order ?? 0}
                  onChange={e => setForm(f => ({ ...f!, order: +e.target.value }))}
                  className={inp}
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setForm(f => ({ ...f!, active: !f!.active }))}
                  className={`w-10 h-5 rounded-full transition-colors ${form.active ? 'bg-[#c9a96e]' : 'bg-t-card'} relative`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-t-secondary text-xs">Visible on site</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setForm(null)} className="flex-1 py-2.5 border border-t-border text-t-secondary rounded-lg text-sm hover:bg-t-card transition-colors">Cancel</button>
                <button onClick={save} disabled={saving} className="flex-1 btn-gold py-2.5 text-sm rounded-lg">
                  {saving ? 'Saving…' : form._id ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 shimmer rounded-xl" />)}</div>
      ) : faqs.length === 0 ? (
        <div className="text-center py-20 text-t-faint">
          <HelpCircle size={48} className="mx-auto mb-4 opacity-20" />
          <p>No FAQ items yet. Add your first question.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={faq._id} className="group flex gap-4 bg-t-card border border-t-border rounded-xl p-5 hover:border-[#c9a96e]/20 transition-all">
              <span className="text-[#c9a96e] text-xs font-mono mt-0.5 flex-shrink-0">#{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-t-primary font-medium text-sm leading-snug">{faq.question}</p>
                    <p className="text-t-muted text-xs mt-1 line-clamp-2 leading-relaxed">{faq.answer}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    {!faq.active && (
                      <span className="text-[10px] text-t-faint bg-t-elevated px-2 py-0.5 rounded-full mr-1 self-start">Hidden</span>
                    )}
                    <button onClick={() => setForm(faq)} className="p-2 text-t-muted hover:text-[#c9a96e] transition-colors"><Pencil size={14} /></button>
                    <button onClick={() => setConfirm(faq._id)} className="p-2 text-t-muted hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
