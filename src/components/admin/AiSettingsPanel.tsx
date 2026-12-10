import { useCallback, useEffect, useState } from 'react';
import { Activity, Bot, CheckCircle2, KeyRound, Loader2, RefreshCw, Save, XCircle } from 'lucide-react';
import type { AiSettingsConfig, GroqModelInfo } from '../../types/models';
import {
  DEFAULT_AI_SETTINGS,
  fetchAiModelsStatus,
  getAiSettings,
  saveAiSettings,
  testAiGroqConnection,
} from '../../services/aiAgentService';
import { formatIndonesianDate } from '../../utils/format';

const FALLBACK_MODELS: GroqModelInfo[] = [
  {
    id: 'llama-3.3-70b-versatile',
    label: 'Llama 3.3 70B Versatile',
    description: 'Model utama untuk penalaran multi-langkah & tool calling admin.',
    recommended: true,
  },
  {
    id: 'meta-llama/llama-4-scout-17b-16e-instruct',
    label: 'Llama 4 Scout 17B',
    description: 'Cepat dan responsif untuk ringkasan data, tool calling, & manajemen konten harian.',
  },
  {
    id: 'meta-llama/llama-4-maverick-17b-128e-instruct',
    label: 'Llama 4 Maverick 17B',
    description: 'Kapasitas konteks luas dan akurat untuk tugas admin kompleks.',
  },
  {
    id: 'openai/gpt-oss-120b',
    label: 'GPT-OSS 120B',
    description: 'Kapasitas penalaran besar untuk analisis dan otomasi multi-langkah.',
  },
  {
    id: 'qwen/qwen3-32b',
    label: 'Qwen 3 32B',
    description: 'Kuat pada analisis terstruktur, SEO, dan penyusunan lowongan.',
  },
  {
    id: 'llama-3.1-8b-instant',
    label: 'Llama 3.1 8B Instant',
    description: 'Latensi sangat rendah dan tersedia hampir di semua akun Groq.',
  },
];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1';

export function AiSettingsPanel({ onToast }: { onToast: (msg: string) => void }) {
  const [settings, setSettings] = useState<AiSettingsConfig>(DEFAULT_AI_SETTINGS);
  const [models, setModels] = useState<GroqModelInfo[]>(FALLBACK_MODELS);
  const [groqConfigured, setGroqConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    latencyMs: number;
    suggestedModel?: string;
    availableModels?: string[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cfg, modelStatus] = await Promise.all([
        getAiSettings(),
        fetchAiModelsStatus().catch(() => ({ groqConfigured: false, models: FALLBACK_MODELS })),
      ]);
      setSettings(cfg);
      setGroqConfigured(modelStatus.groqConfigured);
      if (modelStatus.models.length > 0) {
        setModels(modelStatus.models);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan AI.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (overrideModel?: string) => {
    setSaving(true);
    setError(null);
    try {
      const next = overrideModel ? { ...settings, model: overrideModel } : settings;
      await saveAiSettings(next);
      onToast(
        overrideModel
          ? `Model aktif diubah menjadi ${overrideModel} dan disimpan.`
          : 'Pengaturan Carikerjaan AI berhasil disimpan.'
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan AI.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestGroq = async () => {
    setTesting(true);
    setTestResult(null);
    setError(null);
    try {
      const res = await testAiGroqConnection(settings.model);
      setTestResult({
        ok: res.ok,
        message: res.message,
        latencyMs: res.latencyMs,
        suggestedModel: res.suggestedModel,
        availableModels: res.availableModels,
      });
      await loadData();
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal menguji koneksi Groq API.',
        latencyMs: 0,
      });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-8 flex items-center justify-center gap-2 text-sm text-[#687386] dark:text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Memuat konfigurasi Carikerjaan AI...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Usage & Server Key Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
            Status Environment Groq
          </p>
          <div className="mt-2 flex items-center gap-2">
            {groqConfigured ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <span className="text-sm font-bold text-[#082B65] dark:text-white">
              {groqConfigured ? 'GROQ_API_KEY Aktif' : 'Belum Dikonfigurasi'}
            </span>
          </div>
          <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-1">
            Disimpan aman pada server env backend
          </p>
        </div>

        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
            Total Permintaan AI
          </p>
          <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums">
            {settings.totalRequests.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-1">
            Eksekusi tercatat di server
          </p>
        </div>

        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
            Total Token Terpakai
          </p>
          <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums">
            {settings.totalTokens.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-1">
            Akumulasi pemakaian Groq API
          </p>
        </div>
      </div>

      {/* Main Settings Form */}
      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Bot className="w-5 h-5 text-[#082B65] dark:text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                Konfigurasi Carikerjaan AI (Groq Engine)
              </h2>
              <p className="text-xs text-[#687386] dark:text-slate-400">
                Kelola model Groq, batas token, suhu penalaran, dan instruksi operasional agent.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Segarkan</span>
          </button>
        </div>

        {error && (
          <div className="border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 rounded-lg p-3 text-xs text-[#B91C1C] dark:text-red-300">
            {error}
          </div>
        )}

        {/* Enable Toggle */}
        <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA]/60 dark:bg-slate-800/40 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#082B65] dark:text-white">
              Aktifkan Carikerjaan AI Agent
            </p>
            <p className="text-xs text-[#687386] dark:text-slate-400">
              Nonaktifkan sementara jika ingin membatasi eksekusi otomatis di portal admin.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
            className="w-5 h-5 accent-[#082B65] cursor-pointer"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelCls}>
              Model Groq Utama{' '}
              {models.some((m) => m.liveVerified) && (
                <span className="ml-1 font-normal text-emerald-700 dark:text-emerald-400">
                  (Daftar aktif diverifikasi langsung dari akun Groq Anda)
                </span>
              )}
            </label>
            <select
              value={models.some((m) => m.id === settings.model) ? settings.model : '__custom__'}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  setSettings({ ...settings, model: e.target.value });
                }
              }}
              className={inputCls}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.id}){m.recommended ? ' — Direkomendasikan' : ''}
                </option>
              ))}
              {!models.some((m) => m.id === settings.model) && (
                <option value="__custom__">
                  Model Kustom / Tersimpan ({settings.model})
                </option>
              )}
            </select>
            <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
              {models.find((m) => m.id === settings.model)?.description ||
                'Pilih model Groq yang aktif pada proyek API Anda (Carikerjaan AI juga akan beralih otomatis jika model utama tidak tersedia).'}
            </p>
            {models.some((m) => m.liveVerified) &&
              !models.some((m) => m.id === settings.model) && (
                <div className="mt-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-2.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Model <strong>{settings.model}</strong> tidak terdeteksi pada daftar izin API key Groq Anda saat ini.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSave(models[0].id)}
                    className="px-2.5 py-1 rounded bg-[#082B65] text-white font-semibold hover:bg-[#0D3C8A]"
                  >
                    Gunakan {models[0].id}
                  </button>
                </div>
              )}
          </div>

          <div>
            <label className={labelCls}>Batas Maksimal Token per Respons (256 – 32768)</label>
            <input
              type="number"
              min={256}
              max={32768}
              step={256}
              value={settings.maxTokens}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxTokens: Number(e.target.value || 4096),
                })
              }
              className={`${inputCls} tabular-nums`}
            />
          </div>

          <div>
            <label className={labelCls}>
              Temperature ({settings.temperature.toFixed(2)})
            </label>
            <input
              type="range"
              min={0}
              max={1.2}
              step={0.05}
              value={settings.temperature}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  temperature: Number(e.target.value),
                })
              }
              className="w-full mt-2 accent-[#082B65]"
            />
            <div className="flex justify-between text-[11px] text-[#687386] dark:text-slate-400">
              <span>0.0 (Presisi & deterministik)</span>
              <span>1.2 (Kreatif)</span>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelCls}>
              Instruksi Tambahan Sistem (Opsional)
            </label>
            <textarea
              rows={3}
              value={settings.systemInstructions}
              onChange={(e) =>
                setSettings({ ...settings, systemInstructions: e.target.value })
              }
              placeholder="Contoh: Selalu prioritaskan wilayah Indramayu & Jawa Barat untuk contoh loker dan gunakan gaya penulisan formal."
              className={inputCls}
            />
          </div>
        </div>

        {/* Security Note about API Key */}
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 bg-[#F3F6FA]/70 dark:bg-slate-800/40 flex items-start gap-3">
          <KeyRound className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="text-xs text-[#687386] dark:text-slate-300 space-y-1">
            <p className="font-semibold text-[#182338] dark:text-white">
              Keamanan API Key Groq
            </p>
            <p>
              Demi keamanan, <code className="font-mono">GROQ_API_KEY</code> tidak pernah disimpan di database Firestore maupun dikirim ke browser. Atur variabel <code className="font-mono">GROQ_API_KEY</code> langsung di Environment Variables server / Vercel.
            </p>
          </div>
        </div>

        {testResult && (
          <div
            className={`rounded-lg p-3.5 text-xs border flex items-start gap-2.5 ${
              testResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-red-200 bg-red-50 text-[#B91C1C] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div className="space-y-2">
              <p className="font-semibold">{testResult.message}</p>
              {testResult.suggestedModel && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setSettings((prev) => ({ ...prev, model: testResult.suggestedModel! }));
                      handleSave(testResult.suggestedModel);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#0D3C8A] disabled:opacity-50"
                  >
                    Pakai &amp; Simpan {testResult.suggestedModel}
                  </button>
                </div>
              )}
              {settings.lastTestedAt && (
                <p className="opacity-80">
                  Terakhir diuji: {formatIndonesianDate(settings.lastTestedAt)}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan AI'}</span>
          </button>

          <button
            type="button"
            disabled={testing}
            onClick={handleTestGroq}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 disabled:opacity-50"
          >
            {testing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Activity className="w-4 h-4 text-[#FF8A00]" />
            )}
            <span>{testing ? 'Menguji Koneksi...' : 'Tes Koneksi Groq API'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
