import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  Plus,
  Save,
  Sparkles,
  Trash2,
  User,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  deleteUserCv,
  listUserCvs,
  saveUserCv,
} from '../services/caricvFirestoreService';
import { callCariCvAi, fetchCariCvAiStatus } from '../services/caricvAiClient';
import { exportCoverLetterToPdf, exportCvToPdf } from '../utils/caricvPdf';
import {
  createCvItemId,
  createEmptyCvDraft,
  type CariCvAiAction,
  type CariCvAiRequest,
  type CariCvAiStructuredSuggestion,
  type CvAchievementItem,
  type CvEducationItem,
  type CvExperienceItem,
  type CvTemplateId,
  type UserCvDocument,
  type UserCvDraft,
} from '../types/caricv';
import { CariCvPreview } from '../components/caricv/CariCvPreview';
import { CariCvAiModal } from '../components/caricv/CariCvAiModal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { SeoHead } from '../components/common/SeoHead';

type EditorTab =
  | 'data_diri'
  | 'ringkasan'
  | 'pengalaman'
  | 'pendidikan'
  | 'keahlian'
  | 'optimasi'
  | 'surat_lamaran';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

interface AiModalState {
  open: boolean;
  action: CariCvAiAction | null;
  targetExpId?: string;
  targetEduId?: string;
  loading: boolean;
  error: string | null;
  model: string;
  suggestion: CariCvAiStructuredSuggestion | null;
  extraNotes: string;
  lastPayloadBase: Omit<CariCvAiRequest, 'action' | 'extraNotes'> | null;
}

const EDITOR_TABS: Array<{ id: EditorTab; label: string; Icon: typeof User }> = [
  { id: 'data_diri', label: 'Data Diri', Icon: User },
  { id: 'ringkasan', label: 'Ringkasan', Icon: FileText },
  { id: 'pengalaman', label: 'Pengalaman', Icon: Briefcase },
  { id: 'pendidikan', label: 'Pendidikan', Icon: GraduationCap },
  { id: 'keahlian', label: 'Keahlian', Icon: Wrench },
  { id: 'optimasi', label: 'Optimasi AI', Icon: Wand2 },
  { id: 'surat_lamaran', label: 'Surat Lamaran', Icon: Mail },
];

const TEMPLATE_OPTIONS: Array<{ id: CvTemplateId; name: string; desc: string }> = [
  { id: 'ats_classic', name: 'ATS Klasik', desc: 'Hitam-putih formal, ideal untuk sistem ATS' },
  { id: 'modern_navy', name: 'Modern Navy', desc: 'Header Navy & aksen Oranye khas CariKerjaan' },
  { id: 'minimal_clean', name: 'Minimal Bersih', desc: 'Tata letak rata kiri yang rapi & ringan' },
];

export function CariCvPage() {
  const { firebaseUser, userAccount, jobSeekerProfile, loading: authLoading, getIdToken } =
    useAuth();

  const [savedCvs, setSavedCvs] = useState<UserCvDocument[]>([]);
  const [activeCvId, setActiveCvId] = useState<string | null>(null);
  const [cv, setCv] = useState<UserCvDraft>(() => createEmptyCvDraft());
  const [activeTab, setActiveTab] = useState<EditorTab>('data_diri');
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [certInput, setCertInput] = useState('');

  const [aiStatus, setAiStatus] = useState<{ configured: boolean; model: string } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [aiModal, setAiModal] = useState<AiModalState>({
    open: false,
    action: null,
    loading: false,
    error: null,
    model: '',
    suggestion: null,
    extraNotes: '',
    lastPayloadBase: null,
  });

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const toDraft = (doc: UserCvDocument): UserCvDraft => ({
    title: doc.title,
    targetPosition: doc.targetPosition,
    targetCompany: doc.targetCompany,
    jobDescription: doc.jobDescription,
    template: doc.template,
    personal: { ...doc.personal },
    summary: doc.summary,
    experiences: doc.experiences.map((e) => ({ ...e })),
    educations: doc.educations.map((e) => ({ ...e })),
    skills: [...doc.skills],
    skillsSummary: doc.skillsSummary,
    achievements: doc.achievements.map((a) => ({ ...a })),
    languages: [...doc.languages],
    certifications: [...doc.certifications],
    coverLetter: doc.coverLetter,
  });

  const buildInitialFromProfile = useCallback((): UserCvDraft => {
    const base = createEmptyCvDraft({
      title: 'CV Utama Saya',
      personal: {
        fullName: jobSeekerProfile?.fullName || userAccount?.displayName || firebaseUser?.displayName || '',
        headline: '',
        email: userAccount?.email || firebaseUser?.email || '',
        phone: jobSeekerProfile?.whatsapp || '',
        location: jobSeekerProfile?.address || '',
        linkedin: '',
        portfolio: '',
      },
      summary: jobSeekerProfile?.bio || '',
      skills: jobSeekerProfile?.skills ? [...jobSeekerProfile.skills] : [],
      experiences: jobSeekerProfile?.workExperience
        ? [
            {
              id: createCvItemId('exp'),
              role: 'Pengalaman Kerja',
              company: '',
              location: '',
              startDate: '',
              endDate: '',
              current: false,
              description: jobSeekerProfile.workExperience,
            },
          ]
        : [],
      educations: jobSeekerProfile?.education
        ? [
            {
              id: createCvItemId('edu'),
              institution: '',
              degree: jobSeekerProfile.education,
              fieldOfStudy: '',
              startDate: '',
              endDate: '',
              gpa: '',
              description: '',
            },
          ]
        : [],
    });
    return base;
  }, [firebaseUser, jobSeekerProfile, userAccount]);

  useEffect(() => {
    if (authLoading || !firebaseUser) return;

    let cancelled = false;
    setLoadingList(true);

    (async () => {
      try {
        const [cvs, idToken] = await Promise.all([
          listUserCvs(firebaseUser.uid),
          getIdToken(),
        ]);
        if (cancelled) return;
        setSavedCvs(cvs);
        if (cvs.length > 0) {
          setActiveCvId(cvs[0].id);
          setCv(toDraft(cvs[0]));
        } else {
          setActiveCvId(null);
          setCv(buildInitialFromProfile());
        }

        fetchCariCvAiStatus(idToken)
          .then((status) => {
            if (!cancelled) {
              setAiStatus({ configured: status.configured, model: status.model });
            }
          })
          .catch(() => {
            if (!cancelled) setAiStatus(null);
          });
      } catch (err) {
        if (!cancelled) {
          notify('error', err instanceof Error ? err.message : 'Gagal memuat daftar CV Anda.');
        }
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, firebaseUser, getIdToken, buildInitialFromProfile, notify]);

  const handleSelectCv = (doc: UserCvDocument) => {
    setActiveCvId(doc.id);
    setCv(toDraft(doc));
  };

  const handleCreateNewCv = () => {
    setActiveCvId(null);
    setCv(
      createEmptyCvDraft({
        title: `CV Baru ${savedCvs.length + 1}`,
        personal: {
          fullName:
            jobSeekerProfile?.fullName || userAccount?.displayName || firebaseUser?.displayName || '',
          headline: '',
          email: userAccount?.email || firebaseUser?.email || '',
          phone: jobSeekerProfile?.whatsapp || '',
          location: jobSeekerProfile?.address || '',
          linkedin: '',
          portfolio: '',
        },
      })
    );
    notify('success', 'Draft CV baru dibuat. Jangan lupa klik Simpan CV.');
  };

  const handleImportProfile = () => {
    const imported = buildInitialFromProfile();
    setCv((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        fullName: imported.personal.fullName || prev.personal.fullName,
        email: imported.personal.email || prev.personal.email,
        phone: imported.personal.phone || prev.personal.phone,
        location: imported.personal.location || prev.personal.location,
      },
      summary: prev.summary || imported.summary,
      skills: prev.skills.length > 0 ? prev.skills : imported.skills,
      experiences: prev.experiences.length > 0 ? prev.experiences : imported.experiences,
      educations: prev.educations.length > 0 ? prev.educations : imported.educations,
    }));
    notify('success', 'Data profil CariKerjaan berhasil dimuat ke editor CV.');
  };

  const handleSaveCv = async () => {
    if (!firebaseUser || saving) return;
    setSaving(true);
    try {
      const saved = await saveUserCv(firebaseUser.uid, cv, activeCvId);
      setActiveCvId(saved.id);
      setSavedCvs((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? [saved, ...prev.filter((item) => item.id !== saved.id)]
          : [saved, ...prev];
      });
      notify('success', 'CV berhasil disimpan ke akun Firebase Anda.');
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Gagal menyimpan CV ke Firestore.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteCv = async () => {
    if (!firebaseUser || !deleteTargetId) return;
    setDeleting(true);
    try {
      await deleteUserCv(firebaseUser.uid, deleteTargetId);
      const remaining = savedCvs.filter((item) => item.id !== deleteTargetId);
      setSavedCvs(remaining);
      if (activeCvId === deleteTargetId) {
        if (remaining.length > 0) {
          setActiveCvId(remaining[0].id);
          setCv(toDraft(remaining[0]));
        } else {
          setActiveCvId(null);
          setCv(buildInitialFromProfile());
        }
      }
      notify('success', 'CV berhasil dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus CV.');
    } finally {
      setDeleting(false);
      setDeleteTargetId(null);
    }
  };

  const runGroqAction = useCallback(
    async (
      action: CariCvAiAction,
      options?: {
        targetExpId?: string;
        targetEduId?: string;
        inputText?: string;
        contextItem?: CariCvAiRequest['contextItem'];
        extraNotes?: string;
      }
    ) => {
      if (!firebaseUser) {
        notify('error', 'Silakan masuk akun terlebih dahulu untuk menggunakan Groq AI.');
        return;
      }

      const payloadBase: Omit<CariCvAiRequest, 'action' | 'extraNotes'> = {
        cv,
        targetPosition: cv.targetPosition,
        targetCompany: cv.targetCompany,
        jobDescription: cv.jobDescription,
        inputText: options?.inputText,
        contextItem: options?.contextItem,
      };

      setAiModal({
        open: true,
        action,
        targetExpId: options?.targetExpId,
        targetEduId: options?.targetEduId,
        loading: true,
        error: null,
        model: aiStatus?.model || '',
        suggestion: null,
        extraNotes: options?.extraNotes || '',
        lastPayloadBase: payloadBase,
      });

      try {
        const idToken = await getIdToken();
        const response = await callCariCvAi(idToken, {
          action,
          ...payloadBase,
          extraNotes: options?.extraNotes || '',
        });
        setAiModal((prev) => ({
          ...prev,
          loading: false,
          model: response.model || prev.model,
          suggestion: response.result,
        }));
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Gagal memproses permintaan Groq AI. Silakan coba lagi.';
        setAiModal((prev) => ({
          ...prev,
          loading: false,
          error: message,
        }));
        notify('error', message);
      }
    },
    [firebaseUser, cv, aiStatus?.model, getIdToken, notify]
  );

  const handleRetryAi = (notesOverride?: string) => {
    if (!aiModal.action || !aiModal.lastPayloadBase) return;
    runGroqAction(aiModal.action, {
      targetExpId: aiModal.targetExpId,
      targetEduId: aiModal.targetEduId,
      inputText: aiModal.lastPayloadBase.inputText,
      contextItem: aiModal.lastPayloadBase.contextItem,
      extraNotes: notesOverride !== undefined ? notesOverride : aiModal.extraNotes,
    });
  };

  const handleApplyAiSuggestion = (edited: CariCvAiStructuredSuggestion) => {
    const action = aiModal.action;
    if (!action) return;

    setCv((prev) => {
      const next: UserCvDraft = {
        ...prev,
        personal: { ...prev.personal },
        experiences: prev.experiences.map((e) => ({ ...e })),
        educations: prev.educations.map((e) => ({ ...e })),
        skills: [...prev.skills],
        achievements: prev.achievements.map((a) => ({ ...a })),
      };

      if (action === 'fix_grammar' || action === 'professionalize_text') {
        const text = edited.rewrittenText?.trim();
        if (text) {
          if (aiModal.targetExpId) {
            next.experiences = next.experiences.map((exp) =>
              exp.id === aiModal.targetExpId ? { ...exp, description: text } : exp
            );
          } else {
            next.summary = text;
          }
        }
        return next;
      }

      if (action === 'generate_experience' && aiModal.targetExpId && edited.experienceDescription) {
        next.experiences = next.experiences.map((exp) =>
          exp.id === aiModal.targetExpId
            ? { ...exp, description: edited.experienceDescription || exp.description }
            : exp
        );
        return next;
      }

      if (action === 'generate_education' && aiModal.targetEduId && edited.educationDescription) {
        next.educations = next.educations.map((edu) =>
          edu.id === aiModal.targetEduId
            ? { ...edu, description: edited.educationDescription || edu.description }
            : edu
        );
        return next;
      }

      if (edited.headline !== undefined && edited.headline.trim()) {
        next.personal.headline = edited.headline.trim();
      }
      if (edited.summary !== undefined && edited.summary.trim()) {
        next.summary = edited.summary.trim();
      }
      if (edited.skills && edited.skills.length > 0) {
        next.skills = edited.skills;
      }
      if (edited.skillsSummary !== undefined && edited.skillsSummary.trim()) {
        next.skillsSummary = edited.skillsSummary.trim();
      }
      if (edited.coverLetter !== undefined && edited.coverLetter.trim()) {
        next.coverLetter = edited.coverLetter.trim();
      }

      if (edited.experienceUpdates && edited.experienceUpdates.length > 0) {
        next.experiences = next.experiences.map((exp, idx) => {
          const match =
            edited.experienceUpdates?.find((u) => u.id && u.id === exp.id) ||
            edited.experienceUpdates?.find(
              (u) =>
                u.role.toLowerCase() === exp.role.toLowerCase() &&
                u.company.toLowerCase() === exp.company.toLowerCase()
            ) ||
            (edited.experienceUpdates?.length === next.experiences.length
              ? edited.experienceUpdates[idx]
              : undefined);
          return match?.description ? { ...exp, description: match.description } : exp;
        });
      }

      if (edited.educationUpdates && edited.educationUpdates.length > 0) {
        next.educations = next.educations.map((edu, idx) => {
          const match =
            edited.educationUpdates?.find((u) => u.id && u.id === edu.id) ||
            edited.educationUpdates?.find(
              (u) => u.institution.toLowerCase() === edu.institution.toLowerCase()
            ) ||
            (edited.educationUpdates?.length === next.educations.length
              ? edited.educationUpdates[idx]
              : undefined);
          return match?.description ? { ...edu, description: match.description } : edu;
        });
      }

      if (edited.achievements && edited.achievements.length > 0) {
        const mapped: CvAchievementItem[] = edited.achievements.map((a) => ({
          id: createCvItemId('ach'),
          title: a.title || 'Pencapaian',
          issuer: a.issuer || '',
          year: a.year || '',
          description: a.description || '',
        }));
        next.achievements =
          action === 'generate_achievements' ? [...next.achievements, ...mapped].slice(0, 15) : mapped;
      }

      return next;
    });

    setAiModal((prev) => ({ ...prev, open: false }));
    notify('success', 'Hasil Groq AI berhasil dimasukkan ke editor. Anda tetap dapat mengeditnya sebelum menyimpan.');
  };

  const addExperience = () => {
    const newItem: CvExperienceItem = {
      id: createCvItemId('exp'),
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    };
    setCv((prev) => ({ ...prev, experiences: [...prev.experiences, newItem] }));
  };

  const addEducation = () => {
    const newItem: CvEducationItem = {
      id: createCvItemId('edu'),
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      gpa: '',
      description: '',
    };
    setCv((prev) => ({ ...prev, educations: [...prev.educations, newItem] }));
  };

  const addAchievement = () => {
    const newItem: CvAchievementItem = {
      id: createCvItemId('ach'),
      title: '',
      issuer: '',
      year: '',
      description: '',
    };
    setCv((prev) => ({ ...prev, achievements: [...prev.achievements, newItem] }));
  };

  const addTag = (
    field: 'skills' | 'languages' | 'certifications',
    value: string,
    max: number,
    clear: () => void
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const parts = trimmed
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    setCv((prev) => {
      const merged = Array.from(new Set([...prev[field], ...parts])).slice(0, max);
      return { ...prev, [field]: merged };
    });
    clear();
  };

  const removeTag = (field: 'skills' | 'languages' | 'certifications', idx: number) => {
    setCv((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  const handleDownloadPdf = () => {
    try {
      exportCvToPdf(cv);
      notify('success', 'PDF CV ATS berhasil dibuat langsung di browser Anda.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal membuat file PDF CV.');
    }
  };

  const handleDownloadCoverLetterPdf = () => {
    if (!cv.coverLetter.trim()) {
      notify('error', 'Surat lamaran masih kosong.');
      return;
    }
    try {
      exportCoverLetterToPdf(cv);
      notify('success', 'PDF Surat Lamaran berhasil diunduh.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal mengunduh PDF Surat Lamaran.');
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 flex items-center justify-center gap-2 text-sm text-[#687386] dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin text-[#082B65] dark:text-blue-400" />
        <span>Memuat CariCV...</span>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <>
        <SeoHead
          title="CariCV — Pembuat & Optimasi CV AI ATS | CariKerjaan.web.id"
          description="Buat dan optimalkan CV profesional ATS-friendly serta surat lamaran kerja berbahasa Indonesia dengan bantuan Groq AI di CariKerjaan.web.id."
          canonicalPath="/caricv"
        />
        <section className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white tracking-tight">
            Buat CV &amp; Surat Lamaran Kerja
          </h1>
          <p className="text-sm sm:text-base text-[#687386] dark:text-slate-300 leading-relaxed max-w-lg mx-auto">
            Susun pengalaman, pendidikan, dan keahlian Anda dengan rapi. Simpan di akun pribadi Anda dan unduh langsung dalam format PDF.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#082B65] hover:bg-[#06204C] text-white text-sm font-bold shadow-sm transition-colors"
            >
              <span>Masuk untuk Mulai Buat CV</span>
            </Link>
            <Link
              to="/daftar"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-slate-100 text-sm font-semibold hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
            >
              <span>Daftar Akun Baru</span>
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="CariCV — Editor CV AI ATS-Friendly | CariKerjaan.web.id"
        description="Editor CV profesional dengan integrasi Groq AI, penyimpanan privat Firebase Firestore per akun, dan ekspor PDF ATS langsung di browser."
        canonicalPath="/caricv"
        noindex
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-start gap-2.5 text-xs sm:text-sm ${
            toast.type === 'success'
              ? 'bg-[#F0FDF4] dark:bg-emerald-950 border-[#BBF7D0] dark:border-emerald-800 text-[#166534] dark:text-emerald-200'
              : 'bg-[#FEF2F2] dark:bg-red-950 border-[#FECACA] dark:border-red-900 text-[#B91C1C] dark:text-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <section className="min-h-[calc(100dvh-4rem)] bg-[#F8FAFC] dark:bg-[#0B1220] py-5 sm:py-7">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5">
          {/* Top Bar */}
          <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#082B65] dark:text-white tracking-tight">
                  CariCV
                </h1>
                <p className="text-xs text-[#687386] dark:text-slate-400">
                  Susun, simpan, dan unduh CV Anda dalam format PDF.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMobilePreview((p) => !p)}
                  className="lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>{showMobilePreview ? 'Tutup Pratinjau' : 'Pratinjau CV'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveCv}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#082B65] hover:bg-[#06204C] disabled:opacity-60 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{saving ? 'Menyimpan...' : 'Simpan CV'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh PDF</span>
                </button>
              </div>
            </div>

            {aiStatus && !aiStatus.configured && (
              <div className="rounded-xl border border-[#FDE68A] dark:border-amber-800 bg-[#FFFBEB] dark:bg-amber-950/40 px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#92400E] dark:text-amber-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Layanan Groq AI belum dikonfigurasi pada server (environment variable{' '}
                  <code className="font-mono font-semibold">GROQ_API_KEY</code> belum diatur).
                  Editor CV, simpan ke Firebase, dan ekspor PDF tetap dapat digunakan penuh.
                </span>
              </div>
            )}

            {/* Saved CVs bar */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
              {loadingList ? (
                <span className="text-xs text-[#687386] dark:text-slate-400 inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Memuat daftar CV...
                </span>
              ) : (
                <>
                  {savedCvs.map((doc) => (
                    <div
                      key={doc.id}
                      className={`inline-flex items-center gap-1 rounded-lg border text-xs font-semibold transition-colors ${
                        activeCvId === doc.id
                          ? 'bg-[#082B65] border-[#082B65] text-white'
                          : 'bg-[#F8FAFC] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectCv(doc)}
                        className="px-3 py-1.5 cursor-pointer"
                      >
                        {doc.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(doc.id)}
                        aria-label={`Hapus ${doc.title}`}
                        className={`pr-2 py-1.5 opacity-75 hover:opacity-100 cursor-pointer ${
                          activeCvId === doc.id ? 'text-white' : 'text-[#B91C1C]'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleCreateNewCv}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-dashed border-[#082B65]/40 dark:border-blue-500/40 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>CV Baru</span>
                  </button>
                  {jobSeekerProfile && (
                    <button
                      type="button"
                      onClick={handleImportProfile}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <span>Isi dari Profil Saya</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Mobile preview toggle panel */}
          {showMobilePreview && (
            <div className="lg:hidden space-y-2">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-bold text-[#082B65] dark:text-white">
                  Pratinjau Langsung CV ({TEMPLATE_OPTIONS.find((t) => t.id === cv.template)?.name})
                </p>
                <button
                  type="button"
                  onClick={() => setShowMobilePreview(false)}
                  className="text-xs font-semibold text-[#FF8A00] cursor-pointer"
                >
                  Sembunyikan
                </button>
              </div>
              <CariCvPreview cv={cv} />
            </div>
          )}

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Editor */}
            <div className="lg:col-span-7 space-y-4">
              {/* Editor Tabs */}
              <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-1.5 flex overflow-x-auto gap-1 no-scrollbar">
                {EDITOR_TABS.map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#082B65] text-white'
                          : 'text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
                {activeTab === 'data_diri' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Judul Dokumen CV
                        </label>
                        <input
                          type="text"
                          value={cv.title}
                          onChange={(e) => setCv((p) => ({ ...p, title: e.target.value }))}
                          placeholder="Contoh: CV Admin Gudang 2026"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Posisi Tujuan
                        </label>
                        <input
                          type="text"
                          value={cv.targetPosition}
                          onChange={(e) => setCv((p) => ({ ...p, targetPosition: e.target.value }))}
                          placeholder="Contoh: Staff Administrasi"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          value={cv.personal.fullName}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, fullName: e.target.value },
                            }))
                          }
                          placeholder="Nama lengkap Anda"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Headline / Jabatan Singkat
                        </label>
                        <input
                          type="text"
                          value={cv.personal.headline}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, headline: e.target.value },
                            }))
                          }
                          placeholder="Contoh: Lulusan SMK Akuntansi · Siap Kerja"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          value={cv.personal.email}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, email: e.target.value },
                            }))
                          }
                          placeholder="email@contoh.com"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Nomor HP / WhatsApp
                        </label>
                        <input
                          type="text"
                          value={cv.personal.phone}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, phone: e.target.value },
                            }))
                          }
                          placeholder="08xxxxxxxxxx"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Kota / Domisili
                        </label>
                        <input
                          type="text"
                          value={cv.personal.location}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, location: e.target.value },
                            }))
                          }
                          placeholder="Indramayu, Jawa Barat"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          LinkedIn (opsional)
                        </label>
                        <input
                          type="text"
                          value={cv.personal.linkedin}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, linkedin: e.target.value },
                            }))
                          }
                          placeholder="linkedin.com/in/namaanda"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Portofolio / Website (opsional)
                        </label>
                        <input
                          type="text"
                          value={cv.personal.portfolio}
                          onChange={(e) =>
                            setCv((p) => ({
                              ...p,
                              personal: { ...p.personal, portfolio: e.target.value },
                            }))
                          }
                          placeholder="portofolio.contoh.com"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E5EAF1] dark:border-slate-800 space-y-2">
                      <p className="text-xs font-bold text-[#082B65] dark:text-slate-200">
                        Pilih Template PDF CV
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {TEMPLATE_OPTIONS.map((tpl) => {
                          const selected = cv.template === tpl.id;
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => setCv((p) => ({ ...p, template: tpl.id }))}
                              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#FF8A00] bg-[#FFF7ED] dark:bg-orange-950/30'
                                  : 'border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#082B65]/40'
                              }`}
                            >
                              <p className="text-xs font-bold text-[#082B65] dark:text-white">
                                {tpl.name}
                              </p>
                              <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-0.5">
                                {tpl.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'ringkasan' && (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                          Ringkasan Profil Profesional
                        </h2>
                        <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                          Tulis singkat latar belakang Anda atau gunakan Groq AI saat siap.
                        </p>
                      </div>
                    </div>

                    <textarea
                      rows={6}
                      value={cv.summary}
                      onChange={(e) => setCv((p) => ({ ...p, summary: e.target.value }))}
                      placeholder="Contoh: Saya lulusan SMK jurusan Akuntansi yang terbiasa mengelola laporan kas harian dan Ms. Excel..."
                      className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-sm text-[#182338] dark:text-white leading-relaxed"
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => runGroqAction('generate_summary')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Buat Ringkasan AI</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runGroqAction('fix_grammar', { inputText: cv.summary })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 cursor-pointer"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Perbaiki Tata Bahasa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runGroqAction('professionalize_text', { inputText: cv.summary })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#FF8A00]" />
                        <span>Ubah Profesional</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'pengalaman' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                          Pengalaman Kerja
                        </h2>
                        <p className="text-xs text-[#687386] dark:text-slate-400">
                          Tambahkan pengalaman kerja, magang, atau freelance Anda.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addExperience}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#082B65] text-white text-xs font-bold hover:bg-[#06204C] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Pengalaman</span>
                      </button>
                    </div>

                    {cv.experiences.length === 0 ? (
                      <p className="text-xs text-[#687386] dark:text-slate-400 bg-[#F8FAFC] dark:bg-slate-800/60 border border-dashed border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 text-center">
                        Belum ada pengalaman kerja. Klik &quot;Tambah Pengalaman&quot; untuk mulai menambahkan.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {cv.experiences.map((exp, idx) => (
                          <div
                            key={exp.id}
                            className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#082B65] dark:text-white">
                                Pengalaman #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setCv((p) => ({
                                    ...p,
                                    experiences: p.experiences.filter((x) => x.id !== exp.id),
                                  }))
                                }
                                className="text-xs text-[#B91C1C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={exp.role}
                                onChange={(e) => {
                                  const next = [...cv.experiences];
                                  next[idx] = { ...exp, role: e.target.value };
                                  setCv((p) => ({ ...p, experiences: next }));
                                }}
                                placeholder="Jabatan (mis. Admin Gudang)"
                                className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                              />
                              <input
                                type="text"
                                value={exp.company}
                                onChange={(e) => {
                                  const next = [...cv.experiences];
                                  next[idx] = { ...exp, company: e.target.value };
                                  setCv((p) => ({ ...p, experiences: next }));
                                }}
                                placeholder="Nama Perusahaan"
                                className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                              />
                              <input
                                type="text"
                                value={exp.location}
                                onChange={(e) => {
                                  const next = [...cv.experiences];
                                  next[idx] = { ...exp, location: e.target.value };
                                  setCv((p) => ({ ...p, experiences: next }));
                                }}
                                placeholder="Lokasi (kota)"
                                className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={exp.startDate}
                                  onChange={(e) => {
                                    const next = [...cv.experiences];
                                    next[idx] = { ...exp, startDate: e.target.value };
                                    setCv((p) => ({ ...p, experiences: next }));
                                  }}
                                  placeholder="Mulai (Jan 2023)"
                                  className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#182338] dark:text-white"
                                />
                                <input
                                  type="text"
                                  disabled={exp.current}
                                  value={exp.current ? 'Sekarang' : exp.endDate}
                                  onChange={(e) => {
                                    const next = [...cv.experiences];
                                    next[idx] = { ...exp, endDate: e.target.value };
                                    setCv((p) => ({ ...p, experiences: next }));
                                  }}
                                  placeholder="Selesai"
                                  className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#182338] dark:text-white disabled:opacity-60"
                                />
                              </div>
                            </div>

                            <label className="inline-flex items-center gap-2 text-xs text-[#687386] dark:text-slate-300">
                              <input
                                type="checkbox"
                                checked={exp.current}
                                onChange={(e) => {
                                  const next = [...cv.experiences];
                                  next[idx] = { ...exp, current: e.target.checked };
                                  setCv((p) => ({ ...p, experiences: next }));
                                }}
                                className="rounded border-slate-300"
                              />
                              <span>Masih bekerja di sini</span>
                            </label>

                            <textarea
                              rows={4}
                              value={exp.description}
                              onChange={(e) => {
                                const next = [...cv.experiences];
                                next[idx] = { ...exp, description: e.target.value };
                                setCv((p) => ({ ...p, experiences: next }));
                              }}
                              placeholder="Tuliskan tugas atau tanggung jawab utama Anda (sederhana saja, nanti bisa dirapikan dengan Groq AI)..."
                              className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                            />

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  runGroqAction('generate_experience', {
                                    targetExpId: exp.id,
                                    contextItem: {
                                      role: exp.role,
                                      company: exp.company,
                                      startDate: exp.startDate,
                                      endDate: exp.current ? 'Sekarang' : exp.endDate,
                                    },
                                    extraNotes: exp.description,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Buat Deskripsi AI</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runGroqAction('fix_grammar', {
                                    targetExpId: exp.id,
                                    inputText: exp.description,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-200 cursor-pointer"
                              >
                                <span>Perbaiki Bahasa</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runGroqAction('professionalize_text', {
                                    targetExpId: exp.id,
                                    inputText: exp.description,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-200 cursor-pointer"
                              >
                                <span>Profesionalkan</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'pendidikan' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                          Riwayat Pendidikan
                        </h2>
                        <p className="text-xs text-[#687386] dark:text-slate-400">
                          Tambahkan sekolah, universitas, atau jenjang terakhir Anda.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addEducation}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#082B65] text-white text-xs font-bold hover:bg-[#06204C] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Pendidikan</span>
                      </button>
                    </div>

                    {cv.educations.length === 0 ? (
                      <p className="text-xs text-[#687386] dark:text-slate-400 bg-[#F8FAFC] dark:bg-slate-800/60 border border-dashed border-[#CBD5E1] dark:border-slate-700 rounded-xl p-5 text-center">
                        Belum ada riwayat pendidikan.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {cv.educations.map((edu, idx) => (
                          <div
                            key={edu.id}
                            className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#082B65] dark:text-white">
                                Pendidikan #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setCv((p) => ({
                                    ...p,
                                    educations: p.educations.filter((x) => x.id !== edu.id),
                                  }))
                                }
                                className="text-xs text-[#B91C1C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={edu.institution}
                                onChange={(e) => {
                                  const next = [...cv.educations];
                                  next[idx] = { ...edu, institution: e.target.value };
                                  setCv((p) => ({ ...p, educations: next }));
                                }}
                                placeholder="Nama Sekolah / Universitas"
                                className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                              />
                              <input
                                type="text"
                                value={edu.degree}
                                onChange={(e) => {
                                  const next = [...cv.educations];
                                  next[idx] = { ...edu, degree: e.target.value };
                                  setCv((p) => ({ ...p, educations: next }));
                                }}
                                placeholder="Jenjang (mis. SMK / D3 / S1)"
                                className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                              />
                              <input
                                type="text"
                                value={edu.fieldOfStudy}
                                onChange={(e) => {
                                  const next = [...cv.educations];
                                  next[idx] = { ...edu, fieldOfStudy: e.target.value };
                                  setCv((p) => ({ ...p, educations: next }));
                                }}
                                placeholder="Jurusan / Program Studi"
                                className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                              />
                              <div className="grid grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  value={edu.startDate}
                                  onChange={(e) => {
                                    const next = [...cv.educations];
                                    next[idx] = { ...edu, startDate: e.target.value };
                                    setCv((p) => ({ ...p, educations: next }));
                                  }}
                                  placeholder="Masuk"
                                  className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-[#182338] dark:text-white"
                                />
                                <input
                                  type="text"
                                  value={edu.endDate}
                                  onChange={(e) => {
                                    const next = [...cv.educations];
                                    next[idx] = { ...edu, endDate: e.target.value };
                                    setCv((p) => ({ ...p, educations: next }));
                                  }}
                                  placeholder="Lulus"
                                  className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-[#182338] dark:text-white"
                                />
                                <input
                                  type="text"
                                  value={edu.gpa}
                                  onChange={(e) => {
                                    const next = [...cv.educations];
                                    next[idx] = { ...edu, gpa: e.target.value };
                                    setCv((p) => ({ ...p, educations: next }));
                                  }}
                                  placeholder="IPK"
                                  className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-[#182338] dark:text-white"
                                />
                              </div>
                            </div>

                            <textarea
                              rows={2}
                              value={edu.description}
                              onChange={(e) => {
                                const next = [...cv.educations];
                                next[idx] = { ...edu, description: e.target.value };
                                setCv((p) => ({ ...p, educations: next }));
                              }}
                              placeholder="Catatan singkat (mata kuliah relevan, proyek akhir, organisasi)..."
                              className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#182338] dark:text-white"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                runGroqAction('generate_education', {
                                  targetEduId: edu.id,
                                  contextItem: {
                                    institution: edu.institution,
                                    degree: edu.degree,
                                    fieldOfStudy: edu.fieldOfStudy,
                                    gpa: edu.gpa,
                                    startDate: edu.startDate,
                                    endDate: edu.endDate,
                                  },
                                  extraNotes: edu.description,
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Susun Pendidikan dengan AI</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'keahlian' && (
                  <div className="space-y-6">
                    {/* Skills */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                          Keahlian (Skills)
                        </h2>
                        <button
                          type="button"
                          onClick={() => runGroqAction('generate_skills')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Buat Deskripsi Keahlian AI</span>
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTag('skills', skillInput, 30, () => setSkillInput(''));
                            }
                          }}
                          placeholder="Ketik keahlian (pisah koma), lalu Tekan Enter"
                          className="flex-1 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-[#182338] dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => addTag('skills', skillInput, 30, () => setSkillInput(''))}
                          className="px-4 py-2 rounded-xl bg-[#082B65] text-white text-xs font-bold cursor-pointer"
                        >
                          Tambah
                        </button>
                      </div>

                      {cv.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {cv.skills.map((skill, idx) => (
                            <span
                              key={`${skill}-${idx}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] dark:bg-blue-950/50 border border-[#BFDBFE] dark:border-blue-900 text-[#082B65] dark:text-blue-200 text-xs font-semibold"
                            >
                              <span>{skill}</span>
                              <button
                                type="button"
                                onClick={() => removeTag('skills', idx)}
                                aria-label={`Hapus keahlian ${skill}`}
                                className="hover:text-[#B91C1C] cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <textarea
                        rows={3}
                        value={cv.skillsSummary}
                        onChange={(e) => setCv((p) => ({ ...p, skillsSummary: e.target.value }))}
                        placeholder="Ringkasan keahlian (opsional)..."
                        className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                      />
                    </div>

                    {/* Achievements */}
                    <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[#082B65] dark:text-white inline-flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-[#FF8A00]" />
                          <span>Pencapaian Profesional</span>
                        </h3>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => runGroqAction('generate_achievements')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Susun Pencapaian AI</span>
                          </button>
                          <button
                            type="button"
                            onClick={addAchievement}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-slate-200 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah</span>
                          </button>
                        </div>
                      </div>

                      {cv.achievements.map((ach, idx) => (
                        <div
                          key={ach.id}
                          className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 p-3 space-y-2"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={ach.title}
                              onChange={(e) => {
                                const next = [...cv.achievements];
                                next[idx] = { ...ach, title: e.target.value };
                                setCv((p) => ({ ...p, achievements: next }));
                              }}
                              placeholder="Judul pencapaian"
                              className="rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-[#182338] dark:text-white"
                            />
                            <input
                              type="text"
                              value={ach.issuer}
                              onChange={(e) => {
                                const next = [...cv.achievements];
                                next[idx] = { ...ach, issuer: e.target.value };
                                setCv((p) => ({ ...p, achievements: next }));
                              }}
                              placeholder="Pemberi / Tempat"
                              className="rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-[#182338] dark:text-white"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={ach.year}
                                onChange={(e) => {
                                  const next = [...cv.achievements];
                                  next[idx] = { ...ach, year: e.target.value };
                                  setCv((p) => ({ ...p, achievements: next }));
                                }}
                                placeholder="Tahun"
                                className="flex-1 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-[#182338] dark:text-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setCv((p) => ({
                                    ...p,
                                    achievements: p.achievements.filter((x) => x.id !== ach.id),
                                  }))
                                }
                                aria-label="Hapus pencapaian"
                                className="px-2 text-[#B91C1C] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <textarea
                            rows={2}
                            value={ach.description}
                            onChange={(e) => {
                              const next = [...cv.achievements];
                              next[idx] = { ...ach, description: e.target.value };
                              setCv((p) => ({ ...p, achievements: next }));
                            }}
                            placeholder="Penjelasan singkat hasil/dampak..."
                            className="w-full rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-[#182338] dark:text-white"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Certifications & Languages */}
                    <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                          Sertifikasi &amp; Pelatihan
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={certInput}
                            onChange={(e) => setCertInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addTag('certifications', certInput, 20, () => setCertInput(''));
                              }
                            }}
                            placeholder="Nama sertifikat"
                            className="flex-1 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-[#182338] dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              addTag('certifications', certInput, 20, () => setCertInput(''))
                            }
                            className="px-3 rounded-lg bg-[#082B65] text-white text-xs font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {cv.certifications.map((cert, i) => (
                            <span
                              key={`${cert}-${i}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-xs text-[#182338] dark:text-slate-200"
                            >
                              <span>{cert}</span>
                              <button
                                type="button"
                                onClick={() => removeTag('certifications', i)}
                                className="hover:text-[#B91C1C] cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200">
                          Bahasa
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={langInput}
                            onChange={(e) => setLangInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addTag('languages', langInput, 15, () => setLangInput(''));
                              }
                            }}
                            placeholder="Contoh: Inggris (Menengah)"
                            className="flex-1 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-[#182338] dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => addTag('languages', langInput, 15, () => setLangInput(''))}
                            className="px-3 rounded-lg bg-[#082B65] text-white text-xs font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {cv.languages.map((lang, i) => (
                            <span
                              key={`${lang}-${i}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-xs text-[#182338] dark:text-slate-200"
                            >
                              <span>{lang}</span>
                              <button
                                type="button"
                                onClick={() => removeTag('languages', i)}
                                className="hover:text-[#B91C1C] cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'optimasi' && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                        Optimasi &amp; Tinjau CV
                      </h2>
                      <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                        Sesuaikan isi CV dengan posisi tujuan atau tempelkan deskripsi lowongan kerja.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Posisi yang Dituju
                        </label>
                        <input
                          type="text"
                          value={cv.targetPosition}
                          onChange={(e) => setCv((p) => ({ ...p, targetPosition: e.target.value }))}
                          placeholder="Contoh: Operator Produksi / Admin"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                          Nama Perusahaan (opsional)
                        </label>
                        <input
                          type="text"
                          value={cv.targetCompany}
                          onChange={(e) => setCv((p) => ({ ...p, targetCompany: e.target.value }))}
                          placeholder="Contoh: PT Maju Bersama"
                          className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#082B65] dark:text-slate-200 mb-1">
                        Deskripsi Lowongan Kerja (untuk penyesuaian CV)
                      </label>
                      <textarea
                        rows={5}
                        value={cv.jobDescription}
                        onChange={(e) => setCv((p) => ({ ...p, jobDescription: e.target.value }))}
                        placeholder="Tempelkan persyaratan atau deskripsi pekerjaan dari lowongan yang ingin Anda lamar..."
                        className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => runGroqAction('generate_full_cv')}
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#082B65] hover:bg-[#06204C] text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#FF8A00]" />
                        <span>Buat CV dari Info Saya</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runGroqAction('optimize_for_position')}
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <Wand2 className="w-4 h-4" />
                        <span>Optimalkan Sesuai Posisi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runGroqAction('tailor_to_job')}
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#082B65] dark:border-blue-500 text-[#082B65] dark:text-blue-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <Briefcase className="w-4 h-4" />
                        <span>Sesuaikan dengan Lowongan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runGroqAction('review_cv')}
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#182338] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                        <span>Beri Saran Perbaikan CV</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'surat_lamaran' && (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                          Surat Lamaran Kerja
                        </h2>
                        <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                          Dibuat otomatis berdasarkan data CV, posisi tujuan, dan deskripsi lowongan.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => runGroqAction('generate_cover_letter')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-bold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Buat Otomatis</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadCoverLetterPdf}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={13}
                      value={cv.coverLetter}
                      onChange={(e) => setCv((p) => ({ ...p, coverLetter: e.target.value }))}
                      placeholder="Surat lamaran kerja Anda akan muncul di sini atau Anda dapat menuliskannya langsung..."
                      className="w-full rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-[#182338] dark:text-white leading-relaxed"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right: Desktop Live Preview */}
            <div className="hidden lg:block lg:col-span-5 sticky top-24 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-bold text-[#082B65] dark:text-white">
                  Pratinjau CV ({TEMPLATE_OPTIONS.find((t) => t.id === cv.template)?.name})
                </p>
                <span className="text-[11px] text-[#687386] dark:text-slate-400">
                  Ukuran A4 · ATS-Friendly
                </span>
              </div>
              <CariCvPreview cv={cv} />
            </div>
          </div>
        </div>
      </section>

      <CariCvAiModal
        open={aiModal.open}
        action={aiModal.action}
        loading={aiModal.loading}
        error={aiModal.error}
        model={aiModal.model}
        suggestion={aiModal.suggestion}
        extraNotes={aiModal.extraNotes}
        onExtraNotesChange={(val) => setAiModal((prev) => ({ ...prev, extraNotes: val }))}
        onRetry={handleRetryAi}
        onApply={handleApplyAiSuggestion}
        onClose={() => setAiModal((prev) => ({ ...prev, open: false }))}
      />

      <ConfirmationDialog
        open={Boolean(deleteTargetId)}
        title="Hapus Dokumen CV"
        description="Apakah Anda yakin ingin menghapus dokumen CV ini secara permanen dari akun Anda?"
        confirmLabel="Ya, Hapus"
        destructive
        loading={deleting}
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDeleteCv}
      />
    </>
  );
}
