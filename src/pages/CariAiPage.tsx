import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  GraduationCap,
  History,
  Loader2,
  MapPin,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { SITE_CONFIG } from '../config/site';
import type {
  CariAiChatMessage,
  CariAiChatResponse,
  CariAiJobCard,
} from '../types/models';
import { formatRupiah } from '../utils/format';

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: CariAiChatMessage[];
}

const STORAGE_KEY = 'ckwi_cariai_sessions_v1';
const CARIAI_LOGO_PATH = '/assets/aistudio/20261213_013833_0aa78bde.png';

const QUICK_PROMPTS = [
  'Apakah ada lowongan operator produksi di Karawang?',
  'Ada lowongan kerja di Karawang untuk lulusan SMK?',
  'Info lowongan kerja WFH / remote terbaru',
  'Tips membuat CV agar cepat dipanggil interview HRD',
];

function createSessionId(): string {
  return `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function loadSessionsFromStorage(): ChatSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (s): s is ChatSession =>
          Boolean(s && typeof s.id === 'string' && Array.isArray(s.messages))
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

function saveSessionsToStorage(sessions: ChatSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
  } catch {
    // Ignore quota errors
  }
}

function formatSessionTime(iso: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function renderFormattedInline(text: string): ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|https?:\/\/carikerjaan\.web\.id\/(?:lowongan|perusahaan|carikabar|artikel|laporan|carishop|cariai)[^\s),]*|\/(?:lowongan|perusahaan|carikabar|artikel|laporan|carishop|cariai)(?:\/[a-zA-Z0-9_-]+)?)/g;
  const parts: ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    keyCounter += 1;

    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b_${keyCounter}`} className="font-semibold text-[#082B65] dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('http')) {
      const pathOnly = token.replace(/^https?:\/\/carikerjaan\.web\.id/i, '') || '/';
      parts.push(
        <Link
          key={`l_${keyCounter}`}
          to={pathOnly}
          className="font-semibold text-[#FF8A00] hover:underline break-all"
        >
          {pathOnly}
        </Link>
      );
    } else {
      parts.push(
        <Link
          key={`p_${keyCounter}`}
          to={token}
          className="font-semibold text-[#FF8A00] hover:underline break-all"
        >
          {token}
        </Link>
      );
    }

    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts;
}

function AssistantMessageText({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-[#182338] dark:text-slate-100">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        return (
          <p key={idx} className="break-words">
            {renderFormattedInline(line)}
          </p>
        );
      })}
    </div>
  );
}

function JobRecommendationCard({ job }: { job: CariAiJobCard }) {
  const locationText = [job.city, job.province].filter(Boolean).join(', ');
  const salaryText =
    !job.hideSalary && (job.salaryMin || job.salaryMax)
      ? job.salaryMin && job.salaryMax
        ? `${formatRupiah(job.salaryMin)} – ${formatRupiah(job.salaryMax)}`
        : formatRupiah(job.salaryMin || job.salaryMax)
      : '';

  return (
    <article className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 p-4 flex flex-col justify-between gap-3 hover:border-[#FF8A00]/60 transition-colors">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-[#082B65] dark:text-white leading-snug">
              {job.title}
            </h4>
            <p className="text-xs font-medium text-[#475569] dark:text-slate-300 mt-0.5 inline-flex items-center gap-1">
              <span className="truncate">{job.companyName}</span>
              {job.companyVerified && (
                <BadgeCheck
                  className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0"
                  aria-label="Perusahaan Terverifikasi"
                />
              )}
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
            Aktif
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#687386] dark:text-slate-300">
          <p className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" />
            <span className="truncate">{locationText || 'Indonesia'}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0" />
            <span className="truncate">{job.minEducation || 'Sesuai Persyaratan'}</span>
          </p>
          <p className="flex items-center gap-1.5 sm:col-span-2">
            <Briefcase className="w-3.5 h-3.5 text-[#687386] dark:text-slate-400 shrink-0" />
            <span>
              {job.jobType} · {job.workSystem}
              {salaryText ? ` · ${salaryText}` : ''}
            </span>
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-[#E5EAF1] dark:border-slate-700 flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#687386] dark:text-slate-400">
          {job.deadline ? `Batas: ${job.deadline}` : 'Lowongan aktif'}
        </span>
        <Link
          to={job.url || `/lowongan/${job.slug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <span>Lihat Lowongan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function CariAiPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingStage, setLoadingStage] = useState<'searching' | 'composing'>('searching');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const saved = loadSessionsFromStorage();
    if (saved.length > 0) {
      setSessions(saved);
      setActiveSessionId(saved[0].id);
    } else {
      const initialId = createSessionId();
      const fresh: ChatSession = {
        id: initialId,
        title: 'Percakapan Baru',
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      setSessions([fresh]);
      setActiveSessionId(initialId);
    }
  }, []);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0] || null,
    [sessions, activeSessionId]
  );

  const messages = activeSession?.messages || [];

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, sending]);

  useEffect(() => {
    if (!sending) {
      setLoadingStage('searching');
      return;
    }
    const timer = window.setTimeout(() => {
      setLoadingStage('composing');
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [sending]);

  const persistSessions = (next: ChatSession[]) => {
    setSessions(next);
    saveSessionsToStorage(next);
  };

  const handleNewChat = () => {
    if (sending) return;
    setErrorBanner(null);
    setLastFailedPrompt(null);
    // Reuse current session if already empty
    if (activeSession && activeSession.messages.length === 0) {
      setMobileHistoryOpen(false);
      inputRef.current?.focus();
      return;
    }
    const newId = createSessionId();
    const newSession: ChatSession = {
      id: newId,
      title: 'Percakapan Baru',
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    const next = [newSession, ...sessions].slice(0, 20);
    persistSessions(next);
    setActiveSessionId(newId);
    setMobileHistoryOpen(false);
    inputRef.current?.focus();
  };

  const handleDeleteSession = (id: string) => {
    if (sending) return;
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      const fresh: ChatSession = {
        id: createSessionId(),
        title: 'Percakapan Baru',
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      persistSessions([fresh]);
      setActiveSessionId(fresh.id);
      return;
    }
    persistSessions(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[0].id);
    }
  };

  const sendMessage = async (rawPrompt: string) => {
    const text = rawPrompt.trim();
    if (!text || sending) return;

    setErrorBanner(null);
    setLastFailedPrompt(null);

    const targetSessionId = activeSession?.id || createSessionId();
    const userMsg: CariAiChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    const existingMessages = activeSession?.messages || [];
    const historyForApi = existingMessages
      .filter((m) => !m.error)
      .slice(-10)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    const sessionTitle =
      existingMessages.length === 0
        ? text.slice(0, 48) + (text.length > 48 ? '...' : '')
        : activeSession?.title || 'Percakapan Baru';

    const updatedWithUser: ChatSession = {
      id: targetSessionId,
      title: sessionTitle,
      updatedAt: new Date().toISOString(),
      messages: [...existingMessages, userMsg],
    };

    const nextSessionsAfterUser = sessions.some((s) => s.id === targetSessionId)
      ? [
          updatedWithUser,
          ...sessions.filter((s) => s.id !== targetSessionId),
        ]
      : [updatedWithUser, ...sessions];

    persistSessions(nextSessionsAfterUser);
    setActiveSessionId(targetSessionId);
    setInputText('');
    setSending(true);

    try {
      const resp = await fetch('/api/cariai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyForApi,
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as Partial<CariAiChatResponse>;

      if (!resp.ok || !data.ok || !data.reply) {
        const errText =
          data.error ||
          'Gagal terhubung ke server CARI AI. Silakan coba beberapa saat lagi.';
        setErrorBanner(errText);
        setLastFailedPrompt(text);
        return;
      }

      const aiMsg: CariAiChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        jobs: Array.isArray(data.jobs) ? data.jobs : [],
        createdAt: new Date().toISOString(),
      };

      const finalized: ChatSession = {
        ...updatedWithUser,
        updatedAt: new Date().toISOString(),
        messages: [...updatedWithUser.messages, aiMsg],
      };

      persistSessions([
        finalized,
        ...nextSessionsAfterUser.filter((s) => s.id !== targetSessionId),
      ]);
    } catch {
      setErrorBanner(
        'Koneksi ke server CARI AI terputus. Periksa jaringan internet Anda lalu coba lagi.'
      );
      setLastFailedPrompt(text);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputText);
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputText);
    }
  };

  const cariAiSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'CARI AI — AI For Ask About Jobs',
      url: `${SITE_CONFIG.domain}/cariai`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      inLanguage: 'id-ID',
      description:
        'Asisten AI pencarian lowongan kerja aktif CariKerjaan.web.id berbasis Google Gemini yang terhubung langsung ke database lowongan pekerjaan Indonesia.',
      image: `${SITE_CONFIG.domain}${CARIAI_LOGO_PATH}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
        { '@type': 'ListItem', position: 2, name: 'CariAI', item: `${SITE_CONFIG.domain}/cariai` },
      ],
    },
  ];

  const renderSessionList = () => (
    <div className="space-y-1.5">
      {sessions.map((session) => {
        const isCurrent = session.id === activeSession?.id;
        return (
          <div
            key={session.id}
            className={`group flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
              isCurrent
                ? 'border-[#FF8A00] bg-[#FFF7ED] dark:bg-amber-950/30 text-[#082B65] dark:text-white font-semibold'
                : 'border-transparent hover:bg-[#F3F6FA] dark:hover:bg-slate-800 text-[#475569] dark:text-slate-300'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setActiveSessionId(session.id);
                setErrorBanner(null);
                setMobileHistoryOpen(false);
              }}
              className="flex-1 text-left min-w-0"
            >
              <p className="truncate">{session.title}</p>
              <p className="text-[10px] text-[#94A3B8] dark:text-slate-400 font-normal mt-0.5">
                {session.messages.length} pesan · {formatSessionTime(session.updatedAt)}
              </p>
            </button>
            <button
              type="button"
              onClick={() => handleDeleteSession(session.id)}
              aria-label={`Hapus riwayat ${session.title}`}
              className="p-1 rounded text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 transition-colors shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      <SeoHead
        title="CariAI — Asisten AI Pencarian Lowongan Kerja"
        description="Tanya CariAI (AI For Ask About Jobs) untuk mencari lowongan kerja aktif terbaru di CariKerjaan.web.id berdasarkan lokasi, jabatan, pendidikan, dan perusahaan, serta tips CV & interview."
        canonicalPath="/cariai"
        ogImage={`${SITE_CONFIG.domain}${CARIAI_LOGO_PATH}`}
        structuredData={cariAiSchema}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Top Feature Header */}
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-t-2xl bg-white dark:bg-slate-900 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white rounded-lg px-2 py-1 border border-[#E5EAF1] dark:border-slate-700 shrink-0">
              <img
                src={CARIAI_LOGO_PATH}
                alt="CariAI — AI For Ask About Jobs"
                className="h-8 sm:h-10 w-auto object-contain"
              />
            </div>
            <div className="min-w-0 hidden sm:block">
              <h1 className="text-sm sm:text-base font-bold text-[#082B65] dark:text-white truncate">
                CARI AI · Asisten Pencari Kerja
              </h1>
              <p className="text-xs text-[#687386] dark:text-slate-400 truncate">
                Terhubung langsung ke database lowongan aktif CariKerjaan.web.id
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors"
            >
              <History className="w-3.5 h-3.5" />
              <span>Riwayat</span>
            </button>
            <button
              type="button"
              onClick={handleNewChat}
              disabled={sending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Percakapan Baru</span>
            </button>
          </div>
        </div>

        {/* Main Chat Shell */}
        <div className="border-x border-b border-[#E5EAF1] dark:border-slate-800 rounded-b-2xl bg-[#F8FAFC] dark:bg-slate-950 grid grid-cols-1 lg:grid-cols-12 min-h-[70vh] lg:h-[calc(100vh-210px)] lg:min-h-[540px] overflow-hidden">
          {/* Desktop Conversation History Sidebar */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col border-r border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#687386] dark:text-slate-400">
                Riwayat Percakapan
              </span>
              <span className="text-[11px] font-semibold text-[#94A3B8] tabular-nums">
                {sessions.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">{renderSessionList()}</div>
            <div className="p-3.5 border-t border-[#E5EAF1] dark:border-slate-800 text-[11px] text-[#687386] dark:text-slate-400 leading-relaxed bg-[#F8FAFC] dark:bg-slate-900/60">
              Data lowongan berasal dari database real-time CariKerjaan.web.id. Melamar kerja tidak dipungut biaya apa pun.
            </div>
          </aside>

          {/* Chat Feed + Input Area */}
          <section className="lg:col-span-9 flex flex-col min-h-[65vh] lg:h-full overflow-hidden">
            {/* Scrollable Messages Feed */}
            <div className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-5 space-y-5">
              {messages.length === 0 ? (
                <div className="max-w-2xl mx-auto py-4 sm:py-8 space-y-6">
                  <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-4 text-center">
                    <div className="inline-flex bg-white rounded-xl px-4 py-2 border border-[#E5EAF1] dark:border-slate-700">
                      <img
                        src={CARIAI_LOGO_PATH}
                        alt="CariAI"
                        className="h-12 sm:h-14 w-auto object-contain"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white">
                        Halo! Tanya apa saja tentang lowongan kerja
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                        CARI AI membantu mencarikan lowongan aktif di CariKerjaan.web.id berdasarkan lokasi, posisi, pendidikan, perusahaan, serta tips CV & interview HRD.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#687386] dark:text-slate-400">
                      Coba tanyakan ke CARI AI:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={sending}
                          onClick={() => void sendMessage(prompt)}
                          className="text-left p-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#FF8A00] text-xs sm:text-sm font-medium text-[#182338] dark:text-slate-200 transition-colors flex items-center justify-between gap-2"
                        >
                          <span>{prompt}</span>
                          <ArrowRight className="w-4 h-4 text-[#FF8A00] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="max-w-3xl mx-auto space-y-5">
                  {messages.map((msg) =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-[#082B65] text-white px-4 py-3 text-sm leading-relaxed">
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] dark:bg-slate-800 border border-[#FED7AA] dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-[11px] font-extrabold text-[#FF8A00]">AI</span>
                        </div>
                        <div className="flex-1 min-w-0 space-y-3">
                          <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 px-4 py-3.5">
                            <p className="text-[11px] font-bold text-[#FF8A00] mb-1.5">
                              CARI AI
                            </p>
                            <AssistantMessageText content={msg.content} />
                          </div>

                          {msg.jobs && msg.jobs.length > 0 && (
                            <div className="space-y-2.5">
                              <p className="text-xs font-bold text-[#082B65] dark:text-slate-200">
                                Lowongan Aktif Ditemukan ({msg.jobs.length})
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {msg.jobs.map((job) => (
                                  <JobRecommendationCard key={job.id} job={job} />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}

                  {sending && (
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] dark:bg-slate-800 border border-[#FED7AA] dark:border-slate-700 flex items-center justify-center shrink-0">
                        <Loader2 className="w-4 h-4 text-[#FF8A00] animate-spin" />
                      </div>
                      <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 px-4 py-3 text-xs sm:text-sm text-[#475569] dark:text-slate-300">
                        {loadingStage === 'searching'
                          ? 'Mencari lowongan aktif di database CariKerjaan...'
                          : 'Menyusun jawaban CARI AI...'}
                      </div>
                    </div>
                  )}

                  {errorBanner && (
                    <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2 text-xs sm:text-sm text-red-700 dark:text-red-300">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{errorBanner}</span>
                      </div>
                      {lastFailedPrompt && (
                        <button
                          type="button"
                          onClick={() => void sendMessage(lastFailedPrompt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Coba Lagi</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div ref={feedEndRef} />
                </div>
              )}
            </div>

            {/* Bottom Input Composer */}
            <form
              onSubmit={handleFormSubmit}
              className="border-t border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4"
            >
              <div className="max-w-3xl mx-auto flex items-end gap-2.5">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Tanya lowongan kerja, lokasi, lulusan SMK/S1, atau tips CV..."
                  aria-label="Tulis pertanyaan untuk CARI AI"
                  disabled={sending}
                  maxLength={1000}
                  className="flex-1 resize-none rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FF8A00] min-h-[44px] max-h-32"
                />
                <button
                  type="submit"
                  disabled={sending || !inputText.trim()}
                  aria-label="Kirim pertanyaan ke CARI AI"
                  className="inline-flex items-center justify-center gap-1.5 h-11 px-4 sm:px-5 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] text-white text-sm font-semibold transition-colors disabled:opacity-50 shrink-0"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </div>
              <p className="max-w-3xl mx-auto mt-1.5 text-[11px] text-[#94A3B8] dark:text-slate-500 flex items-center justify-between gap-2">
                <span>Tekan Enter untuk mengirim, Shift + Enter untuk baris baru.</span>
                <Link to="/lowongan" className="text-[#082B65] dark:text-blue-400 hover:underline shrink-0">
                  Lihat semua loker →
                </Link>
              </p>
            </form>
          </section>
        </div>
      </main>

      {/* Mobile History Drawer */}
      {mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat Percakapan CARI AI"
        >
          <div
            className="fixed inset-0 bg-[#182338]/60"
            onClick={() => setMobileHistoryOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col border-r border-[#E5EAF1] dark:border-slate-800">
            <div className="px-4 py-3.5 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-[#082B65] dark:text-white">
                Riwayat Percakapan
              </span>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Tutup riwayat"
                className="p-1.5 rounded-lg text-[#687386] hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 border-b border-[#E5EAF1] dark:border-slate-800">
              <button
                type="button"
                onClick={handleNewChat}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-semibold"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Percakapan Baru</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">{renderSessionList()}</div>
          </div>
        </div>
      )}
    </>
  );
}
