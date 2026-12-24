import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  HelpCircle,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CARICV_ACTION_LABELS,
  type CariCvAiAction,
  type CariCvAiStructuredSuggestion,
} from '../../types/caricv';

interface CariCvAiModalProps {
  open: boolean;
  action: CariCvAiAction | null;
  loading: boolean;
  error: string | null;
  model: string;
  suggestion: CariCvAiStructuredSuggestion | null;
  extraNotes: string;
  onExtraNotesChange: (val: string) => void;
  onRetry: (notesOverride?: string) => void;
  onApply: (edited: CariCvAiStructuredSuggestion) => void;
  onClose: () => void;
}

export function CariCvAiModal({
  open,
  action,
  loading,
  error,
  model,
  suggestion,
  extraNotes,
  onExtraNotesChange,
  onRetry,
  onApply,
  onClose,
}: CariCvAiModalProps) {
  const [draft, setDraft] = useState<CariCvAiStructuredSuggestion>({});
  const [skillsInput, setSkillsInput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  useEffect(() => {
    if (suggestion) {
      setDraft({
        ...suggestion,
        experienceUpdates: suggestion.experienceUpdates?.map((x) => ({ ...x })),
        educationUpdates: suggestion.educationUpdates?.map((x) => ({ ...x })),
        achievements: suggestion.achievements?.map((x) => ({ ...x })),
      });
      setSkillsInput((suggestion.skills || []).join(', '));
    } else {
      setDraft({});
      setSkillsInput('');
    }
  }, [suggestion]);

  if (!open || !action) return null;

  const isReviewOnly = action === 'review_cv';
  const hasApplicableContent = Boolean(
    draft.headline ||
      draft.summary ||
      draft.experienceDescription ||
      draft.educationDescription ||
      draft.rewrittenText ||
      draft.coverLetter ||
      draft.skillsSummary ||
      skillsInput.trim() ||
      (draft.achievements && draft.achievements.length > 0) ||
      (draft.experienceUpdates && draft.experienceUpdates.length > 0) ||
      (draft.educationUpdates && draft.educationUpdates.length > 0)
  );

  const handleCopyMain = async () => {
    const text =
      draft.coverLetter ||
      draft.rewrittenText ||
      draft.summary ||
      draft.experienceDescription ||
      draft.educationDescription ||
      draft.skillsSummary ||
      skillsInput ||
      draft.notes ||
      '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleApplyClick = () => {
    const finalSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30);
    onApply({
      ...draft,
      skills: draft.skills !== undefined ? finalSkills : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#082B65]/50 dark:bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="caricv-ai-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#FFF7ED] dark:bg-orange-950/50 text-[#FF8A00] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="caricv-ai-modal-title"
                className="text-sm sm:text-base font-bold text-[#082B65] dark:text-white truncate"
              >
                {CARICV_ACTION_LABELS[action]}
              </h2>
              <p className="text-[11px] text-[#687386] dark:text-slate-400 truncate">
                Hasil dapat Anda edit sebelum diterapkan ke CV
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela AI"
            className="w-9 h-9 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#687386] hover:text-[#082B65] dark:hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#FF8A00]" />
              <div>
                <p className="text-sm font-bold text-[#082B65] dark:text-white">
                  Sedang menyusun teks...
                </p>
                <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                  Hanya menggunakan informasi yang Anda isi.
                </p>
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 p-4 space-y-3">
              <div className="flex items-start gap-2.5 text-sm text-[#B91C1C] dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => onRetry()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {!loading && !error && suggestion && (
            <>
              {draft.missingInfoQuestions && draft.missingInfoQuestions.length > 0 && (
                <div className="rounded-xl border border-[#FDE68A] dark:border-amber-800 bg-[#FFFBEB] dark:bg-amber-950/40 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#92400E] dark:text-amber-200">
                    <HelpCircle className="w-4 h-4 shrink-0" />
                    <span>Informasi yang Sebaiknya Dilengkapi (Agar AI Tidak Mengarang)</span>
                  </div>
                  <ul className="list-disc pl-5 text-xs text-[#78350F] dark:text-amber-100 space-y-1">
                    {draft.missingInfoQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                  <div className="pt-1 space-y-2">
                    <textarea
                      value={extraNotes}
                      onChange={(e) => onExtraNotesChange(e.target.value)}
                      rows={2}
                      placeholder="Jawab singkat pertanyaan di atas lalu klik Proses Ulang..."
                      className="w-full rounded-lg border border-[#FCD34D] dark:border-amber-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#182338] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF8A00]"
                    />
                    <button
                      type="button"
                      onClick={() => onRetry(extraNotes)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Proses Ulang dengan Tambahan Info</span>
                    </button>
                  </div>
                </div>
              )}

              {typeof draft.readinessScore === 'number' && (
                <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#687386] dark:text-slate-400">
                      Skor Kesiapan CV
                    </p>
                    <p className="text-sm font-bold text-[#082B65] dark:text-white mt-0.5">
                      {draft.readinessScore >= 80
                        ? 'Sangat Siap Dilamar'
                        : draft.readinessScore >= 60
                          ? 'Cukup Baik — Bisa Dipertajam'
                          : 'Perlu Beberapa Penyempurnaan'}
                    </p>
                  </div>
                  <div className="text-3xl font-extrabold text-[#FF8A00] tabular-nums">
                    {draft.readinessScore}
                    <span className="text-sm text-[#687386] dark:text-slate-400">/100</span>
                  </div>
                </div>
              )}

              {draft.strengths && draft.strengths.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#15803D] dark:text-emerald-400">
                    Kelebihan CV
                  </p>
                  <ul className="list-disc pl-5 text-xs text-[#182338] dark:text-slate-200 space-y-1">
                    {draft.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {draft.improvements && draft.improvements.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#082B65] dark:text-blue-300">
                    Saran Perbaikan
                  </p>
                  <ul className="list-disc pl-5 text-xs text-[#182338] dark:text-slate-200 space-y-1">
                    {draft.improvements.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {((draft.keywordMatches && draft.keywordMatches.length > 0) ||
                (draft.missingKeywords && draft.missingKeywords.length > 0)) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {draft.keywordMatches && draft.keywordMatches.length > 0 && (
                    <div className="rounded-xl border border-[#BBF7D0] dark:border-emerald-900 bg-[#F0FDF4] dark:bg-emerald-950/30 p-3">
                      <p className="font-bold text-[#15803D] dark:text-emerald-300 mb-1">
                        Kata Kunci Cocok
                      </p>
                      <p className="text-[#166534] dark:text-emerald-200">
                        {draft.keywordMatches.join(', ')}
                      </p>
                    </div>
                  )}
                  {draft.missingKeywords && draft.missingKeywords.length > 0 && (
                    <div className="rounded-xl border border-[#FED7AA] dark:border-orange-900 bg-[#FFF7ED] dark:bg-orange-950/30 p-3">
                      <p className="font-bold text-[#C2410C] dark:text-orange-300 mb-1">
                        Kata Kunci yang Belum Ada
                      </p>
                      <p className="text-[#9A3412] dark:text-orange-200">
                        {draft.missingKeywords.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {draft.headline !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Headline Profesional
                  </label>
                  <input
                    type="text"
                    value={draft.headline}
                    onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.summary !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Ringkasan Profil
                  </label>
                  <textarea
                    rows={4}
                    value={draft.summary}
                    onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.experienceDescription !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Deskripsi Pengalaman Kerja
                  </label>
                  <textarea
                    rows={6}
                    value={draft.experienceDescription}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, experienceDescription: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.educationDescription !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Deskripsi Riwayat Pendidikan
                  </label>
                  <textarea
                    rows={4}
                    value={draft.educationDescription}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, educationDescription: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.rewrittenText !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Hasil Perbaikan Teks
                  </label>
                  <textarea
                    rows={6}
                    value={draft.rewrittenText}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, rewrittenText: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.skills !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Daftar Keahlian (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.skillsSummary !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Ringkasan Keahlian
                  </label>
                  <textarea
                    rows={3}
                    value={draft.skillsSummary}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, skillsSummary: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white"
                  />
                </div>
              )}

              {draft.experienceUpdates && draft.experienceUpdates.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Pembaruan Pengalaman Kerja
                  </p>
                  {draft.experienceUpdates.map((exp, idx) => (
                    <div
                      key={`${exp.id || exp.role}-${idx}`}
                      className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/60 p-3 space-y-1.5"
                    >
                      <p className="text-xs font-bold text-[#082B65] dark:text-white">
                        {exp.role} {exp.company ? `· ${exp.company}` : ''}
                      </p>
                      <textarea
                        rows={3}
                        value={exp.description}
                        onChange={(e) => {
                          const next = [...(draft.experienceUpdates || [])];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setDraft((prev) => ({ ...prev, experienceUpdates: next }));
                        }}
                        className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#182338] dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              {draft.educationUpdates && draft.educationUpdates.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Pembaruan Pendidikan
                  </p>
                  {draft.educationUpdates.map((edu, idx) => (
                    <div
                      key={`${edu.id || edu.institution}-${idx}`}
                      className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/60 p-3 space-y-1.5"
                    >
                      <p className="text-xs font-bold text-[#082B65] dark:text-white">
                        {edu.institution} {edu.degree ? `· ${edu.degree}` : ''}
                      </p>
                      <textarea
                        rows={2}
                        value={edu.description}
                        onChange={(e) => {
                          const next = [...(draft.educationUpdates || [])];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setDraft((prev) => ({ ...prev, educationUpdates: next }));
                        }}
                        className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#182338] dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              {draft.achievements && draft.achievements.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Pencapaian Profesional
                  </p>
                  {draft.achievements.map((ach, idx) => (
                    <div
                      key={`${ach.title}-${idx}`}
                      className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/60 p-3 text-xs space-y-1"
                    >
                      <p className="font-bold text-[#082B65] dark:text-white">
                        {ach.title} {ach.issuer ? `— ${ach.issuer}` : ''}{' '}
                        {ach.year ? `(${ach.year})` : ''}
                      </p>
                      <p className="text-[#182338] dark:text-slate-200 whitespace-pre-line">
                        {ach.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {draft.coverLetter !== undefined && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                    Surat Lamaran Kerja
                  </label>
                  <textarea
                    rows={12}
                    value={draft.coverLetter}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, coverLetter: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[#182338] dark:text-white leading-relaxed"
                  />
                </div>
              )}

              {draft.notes && (
                <div className="rounded-xl bg-[#F3F6FA] dark:bg-slate-800/80 border border-[#E5EAF1] dark:border-slate-700 p-3 text-xs text-[#475569] dark:text-slate-300">
                  <strong className="text-[#082B65] dark:text-white">Catatan AI:</strong>{' '}
                  {draft.notes}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/80 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={handleCopyMain}
            disabled={loading || !suggestion}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 disabled:opacity-50 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Tersalin' : 'Salin Hasil'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 cursor-pointer"
            >
              Tutup
            </button>
            {!isReviewOnly && suggestion && hasApplicableContent && (
              <button
                type="button"
                onClick={handleApplyClick}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Terapkan ke CV</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
