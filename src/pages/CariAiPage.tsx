import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCheck,
  GraduationCap,
  History,
  MapPin,
  MessageSquare,
  MessageSquarePlus,
  RotateCcw,
  Search,
  SendHorizontal,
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
  'Ada lowongan operator produksi di Karawang?',
  'Info lowongan lulusan SMK terbaru',
  'Lowongan kerja WFH / remote hari ini',
  'Tips membuat CV agar cepat dipanggil HRD',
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

function formatMessageClock(iso: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatSessionListTime(iso: string): string {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    const now = new Date();
    const isSameDay =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();
    if (isSameDay) {
      return formatMessageClock(iso);
    }
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
    }).format(date);
  } catch {
    return '';
  }
}

function formatDateDivider(iso: string): string {
  if (!iso) return 'Hari ini';
  try {
    const date = new Date(iso);
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();
    if (isToday) return 'Hari ini';

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();
    if (isYesterday) return 'Kemarin';

    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return 'Hari ini';
  }
}

function getDateKey(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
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
        <strong key={`b_${keyCounter}`} className="font-semibold text-[#111B21] dark:text-[#E9EDEF]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('http')) {
      const pathOnly = token.replace(/^https?:\/\/carikerjaan\.web\.id/i, '') || '/';
      parts.push(
        <Link
          key={`l_${keyCounter}`}
          to={pathOnly}
          className="font-medium text-[#027EB5] dark:text-[#53BDEB] hover:underline break-all"
        >
          {pathOnly}
        </Link>
      );
    } else {
      parts.push(
        <Link
          key={`p_${keyCounter}`}
          to={token}
          className="font-medium text-[#027EB5] dark:text-[#53BDEB] hover:underline break-all"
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
    <div className="space-y-1 text-[14.5px] leading-[1.45] text-[#111B21] dark:text-[#E9EDEF]">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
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

function WhatsAppWallpaperPattern() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.055] dark:opacity-[0.045]"
    >
      <defs>
        <pattern
          id="wa-chat-pattern"
          width="88"
          height="88"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M14 18h18a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H21l-7 5V22a4 4 0 0 1 4-4Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-[#54656F] dark:text-[#AEBAC1]"
          />
          <rect
            x="52"
            y="14"
            width="22"
            height="16"
            rx="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-[#54656F] dark:text-[#AEBAC1]"
          />
          <path
            d="M58 14v-2a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-[#54656F] dark:text-[#AEBAC1]"
          />
          <circle
            cx="24"
            cy="64"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-[#54656F] dark:text-[#AEBAC1]"
          />
          <path
            d="m31 71 6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="text-[#54656F] dark:text-[#AEBAC1]"
          />
          <path
            d="M54 66h20M54 72h13"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="text-[#54656F] dark:text-[#AEBAC1]"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wa-chat-pattern)" />
    </svg>
  );
}

function JobPreviewCard({ job }: { job: CariAiJobCard }) {
  const locationText = [job.city, job.province].filter(Boolean).join(', ');
  const salaryText =
    !job.hideSalary && (job.salaryMin || job.salaryMax)
      ? job.salaryMin && job.salaryMax
        ? `${formatRupiah(job.salaryMin)} – ${formatRupiah(job.salaryMax)}`
        : formatRupiah(job.salaryMin || job.salaryMax)
      : '';

  return (
    <article className="rounded-lg bg-[#F0F2F5] dark:bg-[#1D282F] border border-[#E2E6EA] dark:border-[#2A3942] overflow-hidden">
      <div className="p-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-[13.5px] font-semibold text-[#111B21] dark:text-[#E9EDEF] leading-snug">
              {job.title}
            </h4>
            <p className="text-xs text-[#54656F] dark:text-[#AEBAC1] mt-0.5 inline-flex items-center gap-1 max-w-full">
              <span className="truncate">{job.companyName}</span>
              {job.companyVerified && (
                <BadgeCheck
                  className="w-3.5 h-3.5 text-[#00A884] shrink-0"
                  aria-label="Perusahaan Terverifikasi"
                />
              )}
            </p>
          </div>
        </div>

        <div className="space-y-1 text-[12px] text-[#54656F] dark:text-[#AEBAC1] pt-0.5">
          <p className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#008069] dark:text-[#00A884] shrink-0" />
            <span className="truncate">{locationText || 'Indonesia'}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-[#54656F] dark:text-[#AEBAC1] shrink-0" />
            <span className="truncate">{job.minEducation || 'Sesuai Persyaratan'}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-[#54656F] dark:text-[#AEBAC1] shrink-0" />
            <span className="truncate">
              {job.jobType} · {job.workSystem}
              {salaryText ? ` · ${salaryText}` : ''}
            </span>
          </p>
        </div>
      </div>

      <Link
        to={job.url || `/lowongan/${job.slug}`}
        className="flex items-center justify-between gap-2 px-3 py-2.5 min-h-[40px] bg-white dark:bg-[#202C33] border-t border-[#E2E6EA] dark:border-[#2A3942] text-xs font-semibold text-[#008069] dark:text-[#00A884] hover:bg-[#F5F6F6] dark:hover:bg-[#2A3942] transition-colors"
      >
        <span>Lihat detail lowongan</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
      </Link>
    </article>
  );
}

export function CariAiPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [historyQuery, setHistoryQuery] = useState('');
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
        title: 'Obrolan Baru',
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

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, historyQuery]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, sending]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [inputText]);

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
    if (activeSession && activeSession.messages.length === 0) {
      setMobileHistoryOpen(false);
      inputRef.current?.focus();
      return;
    }
    const newId = createSessionId();
    const newSession: ChatSession = {
      id: newId,
      title: 'Obrolan Baru',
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
        title: 'Obrolan Baru',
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
        ? text.slice(0, 44) + (text.length > 44 ? '...' : '')
        : activeSession?.title || 'Obrolan Baru';

    const updatedWithUser: ChatSession = {
      id: targetSessionId,
      title: sessionTitle,
      updatedAt: new Date().toISOString(),
      messages: [...existingMessages, userMsg],
    };

    const nextSessionsAfterUser = sessions.some((s) => s.id === targetSessionId)
      ? [updatedWithUser, ...sessions.filter((s) => s.id !== targetSessionId)]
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
        'Asisten AI pencarian lowongan kerja aktif CariKerjaan.web.id berbasis Groq AI yang terhubung langsung ke database lowongan pekerjaan Indonesia.',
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

  const renderSessionList = () => {
    if (filteredSessions.length === 0) {
      return (
        <div className="px-4 py-8 text-center text-xs text-[#667781] dark:text-[#8696A0]">
          Tidak ada riwayat obrolan yang cocok.
        </div>
      );
    }

    return (
      <div className="divide-y divide-[#F0F2F5] dark:divide-[#222E35]">
        {filteredSessions.map((session) => {
          const isCurrent = session.id === activeSession?.id;
          const lastMsg = session.messages[session.messages.length - 1];
          const previewText = lastMsg
            ? lastMsg.content.replace(/\*\*/g, '').slice(0, 56)
            : 'Belum ada pesan';

          return (
            <div
              key={session.id}
              className={`group flex items-center gap-3 px-3.5 min-h-[68px] transition-colors ${
                isCurrent
                  ? 'bg-[#F0F2F5] dark:bg-[#2A3942]'
                  : 'bg-white dark:bg-[#111B21] hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveSessionId(session.id);
                  setErrorBanner(null);
                  setMobileHistoryOpen(false);
                }}
                className="flex-1 flex items-center gap-3 text-left min-w-0 py-3"
              >
                <div className="w-10 h-10 rounded-full bg-[#D9FDD3] dark:bg-[#005C4B] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4 text-[#008069] dark:text-[#D9FDD3]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[14px] font-medium text-[#111B21] dark:text-[#E9EDEF] truncate">
                      {session.title}
                    </p>
                    <span className="text-[11px] text-[#667781] dark:text-[#8696A0] tabular-nums shrink-0">
                      {formatSessionListTime(session.updatedAt)}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#667781] dark:text-[#8696A0] truncate mt-0.5">
                    {previewText}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteSession(session.id)}
                aria-label={`Hapus riwayat ${session.title}`}
                className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#667781] dark:text-[#8696A0] hover:text-red-600 dark:hover:text-red-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <SeoHead
        title="CariAI — Asisten AI Pencarian Lowongan Kerja"
        description="Tanya CariAI (AI For Ask About Jobs) untuk mencari lowongan kerja aktif terbaru di CariKerjaan.web.id berdasarkan lokasi, jabatan, pendidikan, dan perusahaan, serta tips CV & interview."
        canonicalPath="/cariai"
        ogImage={`${SITE_CONFIG.domain}${CARIAI_LOGO_PATH}`}
        structuredData={cariAiSchema}
      />

      <main className="flex-1 flex flex-col md:px-4 lg:px-6 md:py-4 md:max-w-[1360px] w-full mx-auto">
        {/* WhatsApp-inspired Shell: full 100dvh on mobile, framed 2-column WhatsApp Web on desktop */}
        <div className="flex h-[100dvh] md:h-[calc(100dvh-116px)] md:min-h-[560px] md:max-h-[860px] w-full md:rounded-xl overflow-hidden md:border border-[#D1D7DB] dark:border-[#222E35] md:shadow-sm bg-[#EFEAE2] dark:bg-[#0B141A]">
          {/* Desktop Left Sidebar (WhatsApp Web style) */}
          <aside className="hidden lg:flex lg:w-[330px] xl:w-[360px] shrink-0 flex-col border-r border-[#D1D7DB] dark:border-[#222E35] bg-white dark:bg-[#111B21]">
            <div className="h-[60px] px-4 bg-[#F0F2F5] dark:bg-[#202C33] border-b border-[#E9EDEF] dark:border-[#222E35] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[15px] font-semibold text-[#111B21] dark:text-[#E9EDEF] truncate">
                  Riwayat Chat
                </span>
                <span className="text-xs text-[#667781] dark:text-[#8696A0] tabular-nums">
                  ({sessions.length})
                </span>
              </div>
              <button
                type="button"
                onClick={handleNewChat}
                disabled={sending}
                aria-label="Buat obrolan baru"
                title="Obrolan baru"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#54656F] dark:text-[#AEBAC1] hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
              >
                <MessageSquarePlus className="w-5 h-5" />
              </button>
            </div>

            <div className="px-3 py-2 bg-white dark:bg-[#111B21] border-b border-[#F0F2F5] dark:border-[#222E35]">
              <div className="flex items-center gap-2.5 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33] px-3 h-9">
                <Search className="w-4 h-4 text-[#54656F] dark:text-[#8696A0] shrink-0" />
                <input
                  type="text"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="Cari obrolan..."
                  aria-label="Cari riwayat obrolan"
                  className="w-full bg-transparent text-[13px] text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#667781] dark:placeholder:text-[#8696A0] focus:outline-none"
                />
                {historyQuery && (
                  <button
                    type="button"
                    onClick={() => setHistoryQuery('')}
                    aria-label="Bersihkan pencarian"
                    className="text-[#667781] hover:text-[#111B21] dark:hover:text-[#E9EDEF]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">{renderSessionList()}</div>

            <div className="px-4 py-3 border-t border-[#E9EDEF] dark:border-[#222E35] bg-[#F8FAFC] dark:bg-[#182229] text-[11.5px] text-[#667781] dark:text-[#8696A0] flex items-center justify-between gap-2">
              <span className="truncate">Gratis tanpa biaya lamaran</span>
              <Link
                to="/lowongan"
                className="font-semibold text-[#008069] dark:text-[#00A884] hover:underline whitespace-nowrap shrink-0"
              >
                Semua loker
              </Link>
            </div>
          </aside>

          {/* Main Active Chat Pane */}
          <section className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            {/* WhatsApp-style Chat Header */}
            <header className="h-[60px] px-1.5 sm:px-4 bg-[#075E54] dark:bg-[#202C33] text-white flex items-center justify-between gap-1 shrink-0 z-10 shadow-sm">
              <div className="flex items-center gap-1 sm:gap-2.5 min-w-0">
                <Link
                  to="/"
                  aria-label="Kembali ke Beranda"
                  className="md:hidden min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-transform shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>

                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden p-1 shrink-0 border border-white/20">
                  <img
                    src={CARIAI_LOGO_PATH}
                    alt="CariAI"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="min-w-0 pl-1">
                  <h1 className="text-[15.5px] sm:text-[16px] font-semibold leading-tight text-white dark:text-[#E9EDEF] truncate">
                    CARI AI
                  </h1>
                  <p className="text-[12px] leading-tight text-white/85 dark:text-[#8696A0] truncate">
                    {sending
                      ? loadingStage === 'searching'
                        ? 'mencari loker...'
                        : 'mengetik...'
                      : 'online · CariKerjaan.web.id'}
                  </p>
                </div>
              </div>

              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(true)}
                  aria-label="Riwayat obrolan"
                  title="Riwayat obrolan"
                  className="lg:hidden min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white dark:text-[#AEBAC1] hover:bg-white/10 active:scale-95 transition-transform"
                >
                  <History className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNewChat}
                  disabled={sending}
                  aria-label="Obrolan baru"
                  title="Obrolan baru"
                  className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white dark:text-[#AEBAC1] hover:bg-white/10 active:scale-95 transition-transform disabled:opacity-50"
                >
                  <MessageSquarePlus className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Chat Canvas with Subtle Wallpaper Pattern */}
            <div className="relative flex-1 overflow-y-auto overscroll-contain bg-[#EFEAE2] dark:bg-[#0B141A]">
              <WhatsAppWallpaperPattern />

              <div className="relative z-10 max-w-3xl mx-auto px-3 sm:px-5 py-4 space-y-2.5 min-h-full flex flex-col">
                {/* Date pill like WhatsApp */}
                <div className="flex justify-center my-1">
                  <span className="px-3 py-1 rounded-lg bg-white/95 dark:bg-[#182229] text-[#54656F] dark:text-[#8696A0] text-[11.5px] font-medium shadow-[0_1px_1px_rgba(11,20,26,0.12)]">
                    {messages.length > 0 ? formatDateDivider(messages[0].createdAt) : 'Hari ini'}
                  </span>
                </div>

                {messages.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-4 py-4">
                    {/* Welcome WhatsApp-style info bubble */}
                    <div className="w-full max-w-md rounded-xl bg-[#FFF5C4] dark:bg-[#182229] px-4 py-3 text-center shadow-[0_1px_1px_rgba(11,20,26,0.08)]">
                      <p className="text-[12.5px] leading-relaxed text-[#54656F] dark:text-[#FFD279]">
                        Tanyakan lowongan kerja aktif di CariKerjaan.web.id berdasarkan lokasi, posisi, lulusan, atau tips CV dan interview.
                      </p>
                    </div>

                    {/* Quick reply suggestions styled like clean interactive chat choices */}
                    <div className="w-full max-w-md bg-white dark:bg-[#202C33] rounded-2xl shadow-[0_1px_1px_rgba(11,20,26,0.12)] overflow-hidden divide-y divide-[#F0F2F5] dark:divide-[#2A3942]">
                      <div className="px-4 py-3 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-white border border-[#E9EDEF] dark:border-[#2A3942] p-1 shrink-0">
                          <img
                            src={CARIAI_LOGO_PATH}
                            alt="CariAI"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#111B21] dark:text-[#E9EDEF]">
                            Mulai obrolan dengan CARI AI
                          </p>
                          <p className="text-[12px] text-[#667781] dark:text-[#8696A0]">
                            Pilih pertanyaan cepat atau ketik pesan di bawah
                          </p>
                        </div>
                      </div>

                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={sending}
                          onClick={() => void sendMessage(prompt)}
                          className="w-full px-4 py-3 min-h-[48px] text-left text-[13.5px] font-medium text-[#008069] dark:text-[#00A884] hover:bg-[#F5F6F6] dark:hover:bg-[#2A3942] active:bg-[#E9EDEF] dark:active:bg-[#31414B] transition-colors flex items-center justify-between gap-2 disabled:opacity-50"
                        >
                          <span>{prompt}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 pb-2">
                    {messages.map((msg, idx) => {
                      const prevMsg = idx > 0 ? messages[idx - 1] : null;
                      const showDateChip =
                        idx > 0 && getDateKey(msg.createdAt) !== getDateKey(prevMsg?.createdAt || '');
                      const isFirstInGroup = !prevMsg || prevMsg.role !== msg.role || showDateChip;

                      return (
                        <div key={msg.id} className="space-y-2">
                          {showDateChip && (
                            <div className="flex justify-center my-2">
                              <span className="px-3 py-1 rounded-lg bg-white/95 dark:bg-[#182229] text-[#54656F] dark:text-[#8696A0] text-[11.5px] font-medium shadow-[0_1px_1px_rgba(11,20,26,0.12)]">
                                {formatDateDivider(msg.createdAt)}
                              </span>
                            </div>
                          )}

                          {msg.role === 'user' ? (
                            <div
                              className={`flex justify-end ${isFirstInGroup ? 'mt-2' : 'mt-0.5'}`}
                            >
                              <div
                                className={`relative max-w-[85%] sm:max-w-[72%] bg-[#D9FDD3] dark:bg-[#005C4B] text-[#111B21] dark:text-[#E9EDEF] px-3 pt-2 pb-1.5 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] ${
                                  isFirstInGroup
                                    ? 'rounded-lg rounded-tr-none mr-1.5'
                                    : 'rounded-lg mr-1.5'
                                }`}
                              >
                                {isFirstInGroup && (
                                  <svg
                                    aria-hidden="true"
                                    viewBox="0 0 8 13"
                                    className="w-2 h-[13px] absolute top-0 -right-[7px] text-[#D9FDD3] dark:text-[#005C4B] fill-current"
                                  >
                                    <path d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
                                  </svg>
                                )}
                                <p className="whitespace-pre-wrap break-words text-[14.5px] leading-[1.42]">
                                  {msg.content}
                                </p>
                                <div className="flex items-center justify-end gap-1 mt-0.5 -mb-0.5">
                                  <span className="text-[10.5px] text-[#667781] dark:text-white/65 tabular-nums leading-none">
                                    {formatMessageClock(msg.createdAt)}
                                  </span>
                                  <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB] shrink-0" />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div
                              className={`flex justify-start ${isFirstInGroup ? 'mt-2' : 'mt-0.5'}`}
                            >
                              <div
                                className={`relative max-w-[90%] sm:max-w-[78%] bg-white dark:bg-[#202C33] text-[#111B21] dark:text-[#E9EDEF] px-3 pt-2 pb-1.5 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] ${
                                  isFirstInGroup
                                    ? 'rounded-lg rounded-tl-none ml-1.5'
                                    : 'rounded-lg ml-1.5'
                                }`}
                              >
                                {isFirstInGroup && (
                                  <svg
                                    aria-hidden="true"
                                    viewBox="0 0 8 13"
                                    className="w-2 h-[13px] absolute top-0 -left-[7px] text-white dark:text-[#202C33] fill-current"
                                  >
                                    <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
                                  </svg>
                                )}

                                <AssistantMessageText content={msg.content} />

                                {msg.jobs && msg.jobs.length > 0 && (
                                  <div className="mt-2.5 space-y-2">
                                    <p className="text-[11.5px] font-semibold text-[#54656F] dark:text-[#8696A0]">
                                      Lowongan aktif ditemukan ({msg.jobs.length})
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {msg.jobs.map((job) => (
                                        <JobPreviewCard key={job.id} job={job} />
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="flex items-center justify-end mt-1 -mb-0.5">
                                  <span className="text-[10.5px] text-[#667781] dark:text-[#8696A0] tabular-nums leading-none">
                                    {formatMessageClock(msg.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {sending && (
                  <div className="flex justify-start mt-1">
                    <div className="relative ml-1.5 rounded-lg rounded-tl-none bg-white dark:bg-[#202C33] px-3.5 py-2.5 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] flex items-center gap-2.5">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 8 13"
                        className="w-2 h-[13px] absolute top-0 -left-[7px] text-white dark:text-[#202C33] fill-current"
                      >
                        <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
                      </svg>
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8696A0] animate-bounce [animation-delay:-0.2s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8696A0] animate-bounce [animation-delay:-0.1s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8696A0] animate-bounce" />
                      </span>
                      <span className="text-[12.5px] text-[#667781] dark:text-[#8696A0]">
                        {loadingStage === 'searching'
                          ? 'Mencari lowongan aktif...'
                          : 'Sedang mengetik...'}
                      </span>
                    </div>
                  </div>
                )}

                {errorBanner && (
                  <div className="rounded-xl bg-[#FEE2E2] dark:bg-[#3B1D1D] border border-red-200 dark:border-red-900/60 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-sm">
                    <div className="flex items-start gap-2 text-[13px] text-red-800 dark:text-red-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorBanner}</span>
                    </div>
                    {lastFailedPrompt && (
                      <button
                        type="button"
                        onClick={() => void sendMessage(lastFailedPrompt)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Kirim ulang</span>
                      </button>
                    )}
                  </div>
                )}

                <div ref={feedEndRef} className="h-1 shrink-0" />
              </div>
            </div>

            {/* WhatsApp-style Bottom Composer Bar */}
            <form
              onSubmit={handleFormSubmit}
              className="bg-[#F0F2F5] dark:bg-[#202C33] px-2 sm:px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shrink-0 border-t border-[#E2E6EA] dark:border-[#222E35]"
            >
              <div className="max-w-3xl mx-auto flex items-end gap-2">
                <div className="flex-1 flex items-end bg-white dark:bg-[#2A3942] rounded-[24px] px-4 py-1.5 shadow-[0_1px_1px_rgba(11,20,26,0.08)] min-h-[46px]">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleTextareaKeyDown}
                    placeholder="Ketik pesan..."
                    aria-label="Ketik pertanyaan untuk CARI AI"
                    disabled={sending}
                    maxLength={1000}
                    className="w-full resize-none bg-transparent py-1.5 text-[15px] leading-snug text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#667781] dark:placeholder:text-[#8696A0] focus:outline-none max-h-32 overflow-y-auto"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending || !inputText.trim()}
                  aria-label="Kirim pesan"
                  className="w-[46px] h-[46px] min-w-[46px] min-h-[46px] rounded-full bg-[#00A884] hover:bg-[#008F72] active:scale-95 text-white flex items-center justify-center shadow-sm transition-all disabled:opacity-50 shrink-0"
                >
                  <SendHorizontal className="w-5 h-5" />
                </button>
              </div>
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
          aria-label="Riwayat Chat CARI AI"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileHistoryOpen(false)}
          />
          <div className="relative z-10 w-[86vw] max-w-[340px] bg-white dark:bg-[#111B21] h-[100dvh] flex flex-col shadow-xl">
            <div className="h-[60px] px-3 bg-[#075E54] dark:bg-[#202C33] text-white flex items-center justify-between gap-2 shrink-0">
              <span className="text-[15px] font-semibold">Riwayat Chat</span>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Tutup riwayat"
                className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-2.5 border-b border-[#E9EDEF] dark:border-[#222E35] space-y-2">
              <div className="flex items-center gap-2 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33] px-3 h-10">
                <Search className="w-4 h-4 text-[#54656F] dark:text-[#8696A0] shrink-0" />
                <input
                  type="text"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="Cari obrolan..."
                  aria-label="Cari riwayat obrolan"
                  className="w-full bg-transparent text-[14px] text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#667781] dark:placeholder:text-[#8696A0] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleNewChat}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A884] hover:bg-[#008F72] text-white text-sm font-semibold transition-colors"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Obrolan Baru</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">{renderSessionList()}</div>

            <div className="px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-[#E9EDEF] dark:border-[#222E35] bg-[#F8FAFC] dark:bg-[#182229] flex items-center justify-between text-xs text-[#667781] dark:text-[#8696A0]">
              <span>CariKerjaan.web.id</span>
              <Link
                to="/lowongan"
                onClick={() => setMobileHistoryOpen(false)}
                className="font-semibold text-[#008069] dark:text-[#00A884]"
              >
                Semua loker →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
