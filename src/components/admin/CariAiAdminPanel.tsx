import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_CLIENT_AI_SETTINGS,
  adminGetAiSettings,
  adminSaveAiSettings,
} from '../../services/firestoreService';
import type { AiSettingsConfig } from '../../types/models';

interface CariAiAdminPanelProps {
  adminUid: string;
  adminEmail: string;
  onToast: (message: string) => void;
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1.5';

const MODEL_PRESETS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
];

export function CariAiAdminPanel({
  adminUid,
  adminEmail,
  onToast,
}: CariAiAdminPanelProps) {
  const [form, setForm] = useState<Omit<AiSettingsConfig, 'updatedAt'>>({
    ...DEFAULT_CLIENT_AI_SETTINGS,
  });
  const [updatedAt, setUpdatedAt] = useState<string>('');
  const [groqConfigured, setGroqConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminGetAiSettings();
      const loadedModel = (res.settings.modelName || '').trim();
      const effectiveModel =
        !loadedModel || /^(?:models\/)?gemini-/i.test(loadedModel)
          ? 'openai/gpt-oss-120b'
          : loadedModel;
      setForm({
        aiName: res.settings.aiName,
        identity: res.settings.identity,
        systemInstructions: res.settings.systemInstructions,
        languageStyle: res.settings.languageStyle,
        responseRules: res.settings.responseRules,
        aboutCariKerjaan: res.settings.aboutCariKerjaan,
        faq: res.settings.faq,
        additionalKnowledge: res.settings.additionalKnowledge,
        modelName: effectiveModel,
      });
      setUpdatedAt(res.settings.updatedAt || '');
      setGroqConfigured(res.groqConfigured);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat pengaturan CARI AI dari database.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleResetDefaults = () => {
    setForm({ ...DEFAULT_CLIENT_AI_SETTINGS });
    setError(null);
    onToast('Kolom telah diisi dengan template standar CARI AI. Klik Simpan untuk menerapkan.');
  };

  const handleSave = async () => {
    setError(null);
    if (form.aiName.trim().length < 2) {
      setError('Nama AI minimal 2 karakter.');
      return;
    }
    if (form.identity.trim().length < 5) {
      setError('Identitas AI minimal 5 karakter.');
      return;
    }
    if (form.systemInstructions.trim().length < 10) {
      setError('System instructions minimal 10 karakter.');
      return;
    }
    if (form.languageStyle.trim().length < 5) {
      setError('Gaya bahasa minimal 5 karakter.');
      return;
    }
    if (form.responseRules.trim().length < 5) {
      setError('Aturan menjawab minimal 5 karakter.');
      return;
    }
    if (form.aboutCariKerjaan.trim().length < 5) {
      setError('Informasi tentang CariKerjaan.id minimal 5 karakter.');
      return;
    }
    if (form.modelName.trim().length < 3) {
      setError('Model Groq wajib diisi (default: openai/gpt-oss-120b).');
      return;
    }

    setSaving(true);
    try {
      const saved = await adminSaveAiSettings({
        adminUid,
        adminEmail,
        settings: form,
      });
      setUpdatedAt(saved.updatedAt);
      onToast('Pengaturan & pengetahuan CARI AI berhasil disimpan dan langsung aktif.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menyimpan pengaturan CARI AI.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5EAF1] dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-[#082B65] dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#FF8A00]" />
            <span>Pengaturan & Pengetahuan CARI AI</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-1">
            Atur identitas, system instructions, gaya bahasa, FAQ, model Groq, dan pengetahuan tambahan CARI AI. Hanya administrator terverifikasi yang dapat mengakses data ini.
          </p>
        </div>

        <Link
          to="/cariai"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:border-[#FF8A00] transition-colors shrink-0"
        >
          <span>Buka Halaman CARI AI</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {groqConfigured !== null && (
        <div
          className={`rounded-xl border p-4 flex items-start gap-3 text-xs sm:text-sm ${
            groqConfigured
              ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
              : 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
          }`}
        >
          {groqConfigured ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold">
              {groqConfigured
                ? 'Koneksi Groq API di backend siap digunakan.'
                : 'Environment variable GROQ_API_KEY belum terdeteksi di server.'}
            </p>
            {!groqConfigured && (
              <p className="mt-1 opacity-90">
                Tambahkan <code className="font-mono font-semibold">GROQ_API_KEY</code> pada environment variable server/hosting (jangan simpan API key di kode frontend) agar halaman <code className="font-mono">/cariai</code> dapat membalas chat secara langsung.
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs sm:text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-10 flex items-center justify-center gap-2 text-sm text-[#687386]">
          <Loader2 className="w-4 h-4 animate-spin text-[#FF8A00]" />
          <span>Memuat pengaturan CARI AI...</span>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ai-name" className={labelCls}>
                Nama AI
              </label>
              <input
                id="ai-name"
                type="text"
                maxLength={60}
                value={form.aiName}
                onChange={(e) => setForm({ ...form, aiName: e.target.value })}
                placeholder="CARI AI"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="ai-model" className={labelCls}>
                Model AI Groq
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="ai-model"
                  type="text"
                  maxLength={80}
                  value={form.modelName}
                  onChange={(e) => setForm({ ...form, modelName: e.target.value })}
                  placeholder="openai/gpt-oss-120b"
                  className={inputCls}
                />
                <select
                  aria-label="Pilih preset model Groq"
                  value={MODEL_PRESETS.includes(form.modelName) ? form.modelName : ''}
                  onChange={(e) => {
                    if (e.target.value) setForm({ ...form, modelName: e.target.value });
                  }}
                  className="px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-100 shrink-0"
                >
                  <option value="">Preset model...</option>
                  {MODEL_PRESETS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="ai-identity" className={labelCls}>
              Identitas AI
            </label>
            <textarea
              id="ai-identity"
              rows={3}
              maxLength={1500}
              value={form.identity}
              onChange={(e) => setForm({ ...form, identity: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="ai-system" className={labelCls}>
              System Instructions
            </label>
            <textarea
              id="ai-system"
              rows={7}
              maxLength={8000}
              value={form.systemInstructions}
              onChange={(e) => setForm({ ...form, systemInstructions: e.target.value })}
              className={inputCls}
            />
            <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-1">
              Aturan anti-halusinasi database dan pencegahan kebocoran prompt tetap dikunci secara otomatis di backend.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ai-style" className={labelCls}>
                Gaya Bahasa
              </label>
              <textarea
                id="ai-style"
                rows={4}
                maxLength={2000}
                value={form.languageStyle}
                onChange={(e) => setForm({ ...form, languageStyle: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="ai-rules" className={labelCls}>
                Aturan Menjawab
              </label>
              <textarea
                id="ai-rules"
                rows={4}
                maxLength={4000}
                value={form.responseRules}
                onChange={(e) => setForm({ ...form, responseRules: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="ai-about" className={labelCls}>
              Informasi Tentang CariKerjaan.id
            </label>
            <textarea
              id="ai-about"
              rows={4}
              maxLength={4000}
              value={form.aboutCariKerjaan}
              onChange={(e) => setForm({ ...form, aboutCariKerjaan: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="ai-faq" className={labelCls}>
              FAQ (Pertanyaan yang Sering Diajukan)
            </label>
            <textarea
              id="ai-faq"
              rows={6}
              maxLength={6000}
              value={form.faq}
              onChange={(e) => setForm({ ...form, faq: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="ai-extra" className={labelCls}>
              Pengetahuan Tambahan
            </label>
            <textarea
              id="ai-extra"
              rows={4}
              maxLength={6000}
              value={form.additionalKnowledge}
              onChange={(e) => setForm({ ...form, additionalKnowledge: e.target.value })}
              placeholder="Tambahkan promo khusus, pengumuman rekrutmen, jadwal event job fair, atau catatan tambahan untuk AI..."
              className={inputCls}
            />
          </div>

          <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#687386] dark:text-slate-400">
              {updatedAt
                ? `Terakhir diperbarui: ${new Date(updatedAt).toLocaleString('id-ID')}`
                : 'Menggunakan pengaturan default bawaan'}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Isi Template Default</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan CARI AI'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
