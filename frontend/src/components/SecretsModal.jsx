import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Key, Lock, Trash2, Plus, ShieldCheck, X } from 'lucide-react';

export function SecretsModal({ isOpen, onClose }) {
  const [secrets, setSecrets] = useState([]);
  const [keyName, setKeyName] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSecrets = async () => {
    try {
      const res = await api.get('/secrets');
      setSecrets(res.data.secrets || []);
    } catch (err) {
      console.error('Fetch secrets error:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSecrets();
    }
  }, [isOpen]);

  const handleAddSecret = async (e) => {
    e.preventDefault();
    if (!keyName || !keyValue) return;
    setLoading(true);
    setError('');
    try {
      await api.post('/secrets', { key: keyName, value: keyValue });
      setKeyName('');
      setKeyValue('');
      await fetchSecrets();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save secret');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSecret = async (key) => {
    try {
      await api.delete(`/secrets/${key}`);
      await fetchSecrets();
    } catch (err) {
      console.error('Delete secret error:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0D0D12] border border-white/[0.14] w-full max-w-md shadow-2xl relative overflow-hidden text-white">
        <div
          className="h-[2px] w-full"
          style={{
            background:
              'linear-gradient(135deg, #6366F1 0%, #38BDF8 28%, #FACC15 55%, #F97316 78%, #EC4899 100%)',
          }}
        />
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.085] pb-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2 border border-amber-400/30 bg-amber-500/10 text-amber-300">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-medium text-base text-white tracking-tight">Encrypted Secrets Vault</h3>
                <p className="text-[11px] font-mono text-zinc-400">AES-256-GCM WORKSPACE VARIABLES</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 border border-white/[0.1] text-zinc-400 hover:text-white hover:border-white/30 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Add Secret Form */}
          <form onSubmit={handleAddSecret} className="space-y-3 mb-6 bg-[#0B0B10] p-4 border border-white/[0.085]">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-500 mb-1.5">Quick-fill Email SMTP keys:</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => { setKeyName('SMTP_HOST'); setKeyValue('smtp.gmail.com'); }}
                  className="px-2 py-0.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.12] text-[10px] font-mono text-[#38BDF8]"
                >
                  + SMTP_HOST
                </button>
                <button
                  type="button"
                  onClick={() => { setKeyName('SMTP_USER'); setKeyValue(''); }}
                  className="px-2 py-0.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.12] text-[10px] font-mono text-[#38BDF8]"
                >
                  + SMTP_USER
                </button>
                <button
                  type="button"
                  onClick={() => { setKeyName('SMTP_PASS'); setKeyValue(''); }}
                  className="px-2 py-0.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.12] text-[10px] font-mono text-[#38BDF8]"
                >
                  + SMTP_PASS
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-1">Secret Key Name (e.g. SMTP_PASS)</label>
              <input
                type="text"
                placeholder="SMTP_PASS"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value.toUpperCase())}
                className="w-full bg-[#0D0D12] border border-white/[0.14] px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-[#38BDF8] font-mono"
                required
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-1">Secret Token / Value</label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={keyValue}
                onChange={(e) => setKeyValue(e.target.value)}
                className="w-full bg-[#0D0D12] border border-white/[0.14] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#38BDF8] font-mono"
                required
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-amber-200 font-mono uppercase tracking-[0.16em] py-2.5 text-[11px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {loading ? 'Encrypting & Saving...' : 'Save Secret to Vault'}
            </button>
          </form>

          {/* Secrets List */}
          <div>
            <h4 className="font-mono text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-2">Saved Vault Keys ({secrets.length})</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {secrets.length === 0 ? (
                <p className="text-xs text-zinc-500 italic py-2 text-center">No secrets stored yet. Variables can be referenced as &#123;&#123;secrets.KEY&#125;&#125; in nodes.</p>
              ) : (
                secrets.map((sec) => (
                  <div key={sec.key} className="flex items-center justify-between bg-[#0B0B10] px-3 py-2 border border-white/[0.1]">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="font-mono text-xs font-medium text-zinc-200">{sec.key}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteSecret(sec.key)}
                      className="p-1 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
