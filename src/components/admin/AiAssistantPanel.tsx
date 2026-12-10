import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  History,
  Loader2,
  MessageSquarePlus,
  Send,
  Settings,
  Square,
  Trash2,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AiChatMessageItem,
  AiConversationItem,
  AiPendingConfirmation,
  AiSettingsConfig,
  AiToolExecutionTrace,
} from '../../types/models';
import {
  DEFAULT_AI_SETTINGS,
  deleteAiConversation,
  fetchAiModelsStatus,
  getAiSettings,
  listAiConversations,
  saveAiConversation,
  streamAiAgentChat,
  submitAiConfirmationDecision,
} from '../../services/aiAgentService';
import { ConfirmationDialog } from '../common/ConfirmationDialog';

interface LiveExecutionStep {
  id: string;
  label: string;
  state: 'running' | 'done' | 'error' | 'waiting';
  detail?: string;
}

const QUICK_STARTERS = [
  'Tampilkan ringkasan statistik website CariKerjaan hari ini dan cek apakah ada lowongan atau perusahaan yang menunggu moderasi.',
  'Buatkan 3 draf lowongan kerja realistis untuk wilayah Indramayu pada kategori Administrasi & Perkantoran, Retail & Toko, dan IT.',
  'Cek daftar artikel yang ada lalu buatkan 1 artikel baru tips lolos wawancara kerja lengkap dengan meta SEO.',
  'Analisis lowongan yang sudah kadaluarsa dan tampilkan ringkasan aktivitas admin terbaru.',
];

function createLocalId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatShortTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function formatReadableAssistantText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-[#182338] dark:text-slate-100 break-words">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trimEnd();
        if (!line.trim()) {
          return <div key={idx} className="h-1" />;
        }
        const isBullet = /^[-*•]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim());
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return (
          <p
            key={idx}
            className={isBullet ? 'pl-3 border-l-2 border-[#E5EAF1] dark:border-slate-700' : ''}
          >
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                return (
                  <strong key={pIdx} className="font-semibold text-[#082B65] dark:text-blue-300">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                return (
                  <code
                    key={pIdx}
                    className="px-1.5 py-0.5 rounded bg-[#F3F6FA] dark:bg-slate-800 font-mono text-xs text-[#082B65] dark:text-blue-300"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export function AiAssistantPanel({
  adminUid,
  onDataMutated,
  onOpenSettings,
  onToast,
}: {
  adminUid: string;
  onDataMutated: () => Promise<void> | void;
  onOpenSettings: () => void;
  onToast: (msg: string) => void;
}) {
  const [conversations, setConversations] = useState<AiConversationItem[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>(() => createLocalId('conv'));
  const [isPersistedConv, setIsPersistedConv] = useState(false);
  const [messages, setMessages] = useState<AiChatMessageItem[]>([]);
  const [inputText, setInputText] = useState('');

  const [aiSettings, setAiSettings] = useState<AiSettingsConfig>(DEFAULT_AI_SETTINGS);
  const [groqConfigured, setGroqConfigured] = useState<boolean | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [livePhaseText, setLivePhaseText] = useState<string>('');
  const [liveSteps, setLiveSteps] = useState<LiveExecutionStep[]>([]);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [expandedTraceMsgId, setExpandedTraceMsgId] = useState<string | null>(null);
  const [confirmBusyMsgId, setConfirmBusyMsgId] = useState<string | null>(null);
  const [deleteConvTarget, setDeleteConvTarget] = useState<AiConversationItem | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);

  const loadWorkspaceData = useCallback(async () => {
    setLoadingInit(true);
    try {
      const [convList, settingsData, modelsStatus] = await Promise.all([
        listAiConversations().catch(() => []),
        getAiSettings().catch(() => ({ ...DEFAULT_AI_SETTINGS })),
        fetchAiModelsStatus().catch(() => ({ groqConfigured: false, models: [] })),
      ]);
      setConversations(convList);
      setAiSettings(settingsData);
      setGroqConfigured(modelsStatus.groqConfigured);
    } finally {
      setLoadingInit(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, liveSteps.length, livePhaseText]);

  const startNewConversation = () => {
    if (isRunning) return;
    setActiveConvId(createLocalId('conv'));
    setIsPersistedConv(false);
    setMessages([]);
    setStreamError(null);
    setLivePhaseText('');
    setLiveSteps([]);
    setMobileHistoryOpen(false);
  };

  const selectConversation = (conv: AiConversationItem) => {
    if (isRunning) return;
    setActiveConvId(conv.conversationId);
    setIsPersistedConv(true);
    setMessages(conv.messages || []);
    setStreamError(null);
    setLivePhaseText('');
    setLiveSteps([]);
    setMobileHistoryOpen(false);
  };

  const persistConversationMessages = async (
    convId: string,
    nextMessages: AiChatMessageItem[],
    wasPersisted: boolean
  ) => {
    const firstUserMsg = nextMessages.find((m) => m.role === 'user')?.content || 'Percakapan Baru';
    const title = firstUserMsg.replace(/\s+/g, ' ').trim().slice(0, 72) || 'Percakapan Baru';
    await saveAiConversation({
      conversationId: convId,
      adminId: adminUid,
      title,
      messages: nextMessages,
      isNew: !wasPersisted,
    });
    setIsPersistedConv(true);
    const updatedList = await listAiConversations().catch(() => conversations);
    setConversations(updatedList);
  };

  const handleStopGeneration = () => {
    abortRef.current?.abort();
  };

  const handleSendMessage = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? inputText).trim();
    if (!text || isRunning) return;

    setStreamError(null);
    if (!overridePrompt) setInputText('');

    const userMsg: AiChatMessageItem = {
      id: createLocalId('msg'),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    const historyPayload = messages
      .filter((m) => m.content.trim().length > 0)
      .slice(-14)
      .map((m) => ({ role: m.role, content: m.content }));

    const nextMessagesWithUser = [...messages, userMsg];
    setMessages(nextMessagesWithUser);
    setIsRunning(true);
    setLivePhaseText('Menghubungi Carikerjaan AI...');
    setLiveSteps([]);

    const controller = new AbortController();
    abortRef.current = controller;

    const toolTraces: AiToolExecutionTrace[] = [];
    let pendingConfirmations: AiPendingConfirmation[] = [];
    let completedAssistantMsg: AiChatMessageItem | null = null;
    let errorFromStream: string | null = null;

    try {
      await streamAiAgentChat({
        prompt: text,
        conversationId: activeConvId,
        history: historyPayload,
        signal: controller.signal,
        onEvent: (ev) => {
          if (ev.type === 'status') {
            setLivePhaseText(ev.message);
          } else if (ev.type === 'tool_start') {
            setLiveSteps((prev) => [
              ...prev,
              {
                id: `${ev.step}_${ev.toolName}_${prev.length}`,
                label: `${ev.toolName}`,
                detail: ev.summary,
                state: 'running',
              },
            ]);
          } else if (ev.type === 'tool_result') {
            toolTraces.push({
              step: ev.step,
              toolName: ev.toolName,
              ok: ev.ok,
              changedTarget: ev.changedTarget,
              summary: ev.summary,
            });
            setLiveSteps((prev) => {
              const copy = [...prev];
              for (let i = copy.length - 1; i >= 0; i -= 1) {
                if (copy[i].label === ev.toolName && copy[i].state === 'running') {
                  copy[i] = {
                    ...copy[i],
                    state: ev.summary.startsWith('Menunggu konfirmasi')
                      ? 'waiting'
                      : ev.ok
                        ? 'done'
                        : 'error',
                    detail: ev.summary,
                  };
                  break;
                }
              }
              return copy;
            });
          } else if (ev.type === 'confirmation_required') {
            pendingConfirmations = ev.items;
          } else if (ev.type === 'assistant_message') {
            completedAssistantMsg = {
              id: createLocalId('msg'),
              role: 'assistant',
              content: ev.content,
              createdAt: new Date().toISOString(),
              model: ev.model,
              tokensUsed: ev.tokensUsed,
              toolsUsed: ev.toolsUsed,
              changedTargets: ev.changedTargets,
              toolTrace: toolTraces,
              pendingConfirmations:
                pendingConfirmations.length > 0 ? pendingConfirmations : undefined,
            };
          } else if (ev.type === 'error') {
            errorFromStream = ev.message;
          }
        },
      });

      if (completedAssistantMsg) {
        const finalList = [...nextMessagesWithUser, completedAssistantMsg];
        setMessages(finalList);
        await persistConversationMessages(activeConvId, finalList, isPersistedConv).catch(() => {});
        const msgObj = completedAssistantMsg as AiChatMessageItem;
        if (msgObj.changedTargets && msgObj.changedTargets.length > 0) {
          await onDataMutated();
        }
      } else if (errorFromStream) {
        setStreamError(errorFromStream);
        const errMsg: AiChatMessageItem = {
          id: createLocalId('msg'),
          role: 'assistant',
          content: `Terjadi kendala saat menjalankan instruksi: ${errorFromStream}`,
          createdAt: new Date().toISOString(),
          toolTrace: toolTraces,
        };
        const finalList = [...nextMessagesWithUser, errMsg];
        setMessages(finalList);
        await persistConversationMessages(activeConvId, finalList, isPersistedConv).catch(() => {});
      }
    } catch (err) {
      const msg = controller.signal.aborted
        ? 'Eksekusi AI dihentikan oleh administrator.'
        : err instanceof Error
          ? err.message
          : 'Gagal terhubung ke server Carikerjaan AI.';
      setStreamError(msg);
      const errReply: AiChatMessageItem = {
        id: createLocalId('msg'),
        role: 'assistant',
        content: msg,
        createdAt: new Date().toISOString(),
        toolTrace: toolTraces,
      };
      const finalList = [...nextMessagesWithUser, errReply];
      setMessages(finalList);
      await persistConversationMessages(activeConvId, finalList, isPersistedConv).catch(() => {});
    } finally {
      abortRef.current = null;
      setIsRunning(false);
      setLivePhaseText('');
    }
  };

  const handleConfirmationDecision = async (
    msg: AiChatMessageItem,
    decision: 'approve' | 'cancel'
  ) => {
    if (!msg.pendingConfirmations || msg.pendingConfirmations.length === 0) return;
    setConfirmBusyMsgId(msg.id);
    setStreamError(null);
    try {
      const res = await submitAiConfirmationDecision({
        decision,
        conversationId: activeConvId,
        items: msg.pendingConfirmations,
      });

      const resolvedMessages: AiChatMessageItem[] = messages.map((m) =>
        m.id === msg.id
          ? {
              ...m,
              confirmationResolved: decision === 'approve' ? 'approved' : 'cancelled',
            }
          : m
      );

      const followUpMsg: AiChatMessageItem = {
        id: createLocalId('msg'),
        role: 'assistant',
        content: res.summary,
        createdAt: new Date().toISOString(),
        changedTargets: res.results
          .map((r) => r.changedTarget)
          .filter((x): x is string => Boolean(x)),
      };

      const nextList = [...resolvedMessages, followUpMsg];
      setMessages(nextList);
      await persistConversationMessages(activeConvId, nextList, isPersistedConv).catch(() => {});
      onToast(res.summary);
      if (decision === 'approve' && res.ok) {
        await onDataMutated();
      }
    } catch (err) {
      setStreamError(err instanceof Error ? err.message : 'Gagal memproses konfirmasi.');
    } finally {
      setConfirmBusyMsgId(null);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-[#E5EAF1] dark:border-slate-800">
        <button
          type="button"
          onClick={startNewConversation}
          disabled={isRunning}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-xs font-semibold hover:bg-[#06204C] transition-colors disabled:opacity-50"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span>Percakapan Baru</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400">
          Riwayat Percakapan ({conversations.length})
        </p>

        {conversations.length === 0 ? (
          <p className="px-2.5 py-4 text-xs text-[#687386] dark:text-slate-400">
            Belum ada riwayat tersimpan. Mulai instruksi baru untuk menyimpannya otomatis.
          </p>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.conversationId === activeConvId && isPersistedConv;
            return (
              <div
                key={conv.conversationId}
                className={`group flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors ${
                  isSelected
                    ? 'bg-[#082B65]/10 dark:bg-blue-900/40 text-[#082B65] dark:text-blue-200'
                    : 'hover:bg-[#F3F6FA] dark:hover:bg-slate-800 text-[#182338] dark:text-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectConversation(conv)}
                  className="flex-1 min-w-0 text-left"
                >
                  <p className="text-xs font-semibold truncate">{conv.title}</p>
                  <p className="text-[11px] text-[#687386] dark:text-slate-400 tabular-nums mt-0.5">
                    {conv.messages?.length || 0} pesan
                  </p>
                </button>
                <button
                  type="button"
                  aria-label={`Hapus percakapan ${conv.title}`}
                  onClick={() => setDeleteConvTarget(conv)}
                  className="p-1.5 rounded text-[#687386] hover:text-[#B91C1C] dark:text-slate-400 dark:hover:text-red-400 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const isAiReady = groqConfigured === true && aiSettings.enabled;

  return (
    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden flex flex-col h-[calc(100vh-14rem)] min-h-[560px]">
      {/* Top Header */}
      <div className="px-4 py-3 border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            aria-label="Buka riwayat percakapan"
            className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-slate-200"
          >
            <History className="w-4 h-4" />
          </button>

          <div className="w-9 h-9 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-[#082B65] dark:text-white truncate">
                Carikerjaan AI
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                  loadingInit
                    ? 'border-[#E5EAF1] bg-white text-[#687386] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'
                    : isAiReady
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    loadingInit
                      ? 'bg-slate-400'
                      : isAiReady
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : 'bg-amber-500'
                  }`}
                />
                {loadingInit
                  ? 'Memeriksa...'
                  : !aiSettings.enabled
                    ? 'AI Nonaktif'
                    : groqConfigured
                      ? 'Groq Terhubung'
                      : 'API Key Env Kosong'}
              </span>
            </div>
            <p className="text-xs text-[#687386] dark:text-slate-400 truncate font-mono">
              Model: {aiSettings.model}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startNewConversation}
            disabled={isRunning}
            className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Chat Baru</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pengaturan AI</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Conversation Sidebar */}
        <div className="hidden lg:block w-64 shrink-0 border-r border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900">
          {renderSidebarContent()}
        </div>

        {/* Mobile History Drawer */}
        {mobileHistoryOpen && (
          <div className="lg:hidden absolute inset-0 z-30 flex">
            <div className="w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-[#E5EAF1] dark:border-slate-800 h-full flex flex-col">
              <div className="px-3 py-2.5 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-[#082B65] dark:text-white">
                  Riwayat Percakapan
                </span>
                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(false)}
                  className="p-1.5 rounded text-[#687386] dark:text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">{renderSidebarContent()}</div>
            </div>
            <button
              type="button"
              aria-label="Tutup riwayat"
              onClick={() => setMobileHistoryOpen(false)}
              className="flex-1 bg-black/40"
            />
          </div>
        )}

        {/* Chat Stream & Input */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950/30">
          {groqConfigured === false && !loadingInit && (
            <div className="mx-4 mt-3 border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 rounded-lg p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">GROQ_API_KEY belum terdeteksi di server backend.</p>
                <p className="mt-0.5">
                  Tambahkan <code className="font-mono">GROQ_API_KEY</code> pada environment variables server (atau Vercel Project Settings) agar AI Agent dapat mengeksekusi perintah.
                </p>
              </div>
            </div>
          )}

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
            {messages.length === 0 ? (
              <div className="max-w-2xl mx-auto py-6 space-y-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00]">
                    <Bot className="w-4 h-4" />
                    <span>Autonomous Administrative Agent · CariKerjaan.web.id</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white">
                    Perintahkan pengelolaan operasional website dalam bahasa Indonesia
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed">
                    Carikerjaan AI terhubung langsung dengan Firestore untuk membuat, memperbarui,
                    memverifikasi perusahaan, menerbitkan lowongan & artikel, menganalisis SEO,
                    serta memantau analitik platform secara nyata.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {QUICK_STARTERS.map((starter, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isRunning}
                      onClick={() => handleSendMessage(starter)}
                      className="text-left p-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA]/70 dark:bg-slate-900 hover:border-[#082B65] dark:hover:border-blue-500 transition-colors text-xs text-[#182338] dark:text-slate-200 leading-relaxed disabled:opacity-50"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const traceOpen = expandedTraceMsgId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[92%] sm:max-w-[82%] space-y-2 ${
                        isUser
                          ? 'bg-[#082B65] dark:bg-blue-700 text-white rounded-2xl rounded-br-sm px-4 py-3'
                          : 'bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl rounded-bl-sm px-4 py-3.5 w-full sm:w-auto'
                      }`}
                    >
                      {!isUser && (
                        <div className="flex items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-2 mb-1">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#082B65] dark:text-blue-300">
                            <Bot className="w-3.5 h-3.5 text-[#FF8A00]" />
                            Carikerjaan AI
                          </span>
                          <span className="text-[11px] text-[#687386] dark:text-slate-400 tabular-nums">
                            {formatShortTime(msg.createdAt)}
                          </span>
                        </div>
                      )}

                      {isUser ? (
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      ) : (
                        formatReadableAssistantText(msg.content)
                      )}

                      {/* Tool Execution Trace */}
                      {!isUser && msg.toolTrace && msg.toolTrace.length > 0 && (
                        <div className="pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTraceMsgId(traceOpen ? null : msg.id)
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-blue-300"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                            <span>
                              {msg.toolTrace.length} aksi database dijalankan
                            </span>
                            {traceOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {traceOpen && (
                            <div className="mt-2 space-y-1.5 bg-[#F3F6FA] dark:bg-slate-800/70 rounded-lg p-2.5">
                              {msg.toolTrace.map((t, tIdx) => (
                                <div
                                  key={tIdx}
                                  className="flex items-start gap-2 text-xs"
                                >
                                  {t.ok ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  ) : (
                                    <XCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                  )}
                                  <div className="min-w-0">
                                    <span className="font-mono font-semibold text-[#082B65] dark:text-blue-300">
                                      {t.toolName}
                                    </span>
                                    <p className="text-[#687386] dark:text-slate-300">
                                      {t.summary}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Confirmation Card for Destructive Actions */}
                      {!isUser &&
                        msg.pendingConfirmations &&
                        msg.pendingConfirmations.length > 0 && (
                          <div className="mt-2 border border-red-200 dark:border-red-900 bg-red-50/70 dark:bg-red-950/30 rounded-xl p-3.5 space-y-3">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-[#B91C1C] dark:text-red-400 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-bold text-[#B91C1C] dark:text-red-300">
                                  Konfirmasi Penghapusan Permanen
                                </p>
                                <p className="text-xs text-[#182338] dark:text-slate-200 mt-0.5">
                                  Aksi berikut bersifat permanen di Firestore dan membutuhkan persetujuan eksplisit Anda:
                                </p>
                              </div>
                            </div>

                            <ul className="space-y-1.5 text-xs">
                              {msg.pendingConfirmations.map((item) => (
                                <li
                                  key={item.actionId}
                                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900/60"
                                >
                                  <p className="font-semibold text-[#182338] dark:text-white">
                                    [{item.targetType.toUpperCase()}] {item.targetLabel}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#687386] dark:text-slate-400">
                                    ID: {item.targetId} · {item.warning}
                                  </p>
                                </li>
                              ))}
                            </ul>

                            {msg.confirmationResolved ? (
                              <p className="text-xs font-semibold text-[#687386] dark:text-slate-300">
                                Status:{' '}
                                {msg.confirmationResolved === 'approved'
                                  ? 'Disetujui & dieksekusi'
                                  : 'Dibatalkan oleh administrator'}
                              </p>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={confirmBusyMsgId === msg.id}
                                  onClick={() => handleConfirmationDecision(msg, 'approve')}
                                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-red-800 disabled:opacity-50"
                                >
                                  {confirmBusyMsgId === msg.id
                                    ? 'Menghapus...'
                                    : 'Ya, Hapus Permanen'}
                                </button>
                                <button
                                  type="button"
                                  disabled={confirmBusyMsgId === msg.id}
                                  onClick={() => handleConfirmationDecision(msg, 'cancel')}
                                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#182338] dark:text-slate-200 disabled:opacity-50"
                                >
                                  Batalkan
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                      {!isUser && (msg.model || typeof msg.tokensUsed === 'number') && (
                        <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] text-[#687386] dark:text-slate-400 tabular-nums">
                          {msg.model && <span className="font-mono">{msg.model}</span>}
                          {typeof msg.tokensUsed === 'number' && msg.tokensUsed > 0 && (
                            <span>{msg.tokensUsed.toLocaleString('id-ID')} token</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Real-time Backend Stream Progress */}
            {isRunning && (
              <div className="max-w-[92%] sm:max-w-[82%] border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900 rounded-2xl rounded-bl-sm p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#082B65] dark:text-blue-300">
                  <Loader2 className="w-4 h-4 animate-spin text-[#FF8A00] shrink-0" />
                  <span>{livePhaseText || 'Memproses instruksi...'}</span>
                </div>

                {liveSteps.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-[#E5EAF1] dark:border-slate-800">
                    {liveSteps.map((step) => (
                      <div key={step.id} className="flex items-start gap-2 text-xs">
                        {step.state === 'running' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" />
                        ) : step.state === 'done' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : step.state === 'waiting' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <span className="font-mono font-semibold text-[#182338] dark:text-slate-200">
                            {step.label}
                          </span>
                          {step.detail && (
                            <p className="text-[#687386] dark:text-slate-400">{step.detail}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div ref={scrollAnchorRef} />
          </div>

          {streamError && (
            <div className="mx-4 mb-2 border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 rounded-lg px-3 py-2 text-xs text-[#B91C1C] dark:text-red-300 flex items-center justify-between gap-2">
              <span>{streamError}</span>
              <button
                type="button"
                onClick={() => setStreamError(null)}
                className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/40"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Composer */}
          <div className="p-3 sm:p-4 border-t border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isRunning}
                placeholder="Tulis perintah admin (misal: Buatkan 3 draf loker Indramayu, lalu publikasikan semuanya)..."
                className="flex-1 resize-none px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA]/50 dark:bg-slate-800 text-sm text-[#182338] dark:text-white focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400 disabled:opacity-60"
              />
              {isRunning ? (
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 hover:bg-red-800"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!inputText.trim()}
                  onClick={() => handleSendMessage()}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#082B65] dark:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 hover:bg-[#06204C] disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-1.5">
              Tekan Enter untuk mengirim, Shift+Enter untuk baris baru. Penghapusan permanen selalu meminta konfirmasi Anda.
            </p>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteConvTarget)}
        title="Hapus Riwayat Percakapan"
        description={`Hapus percakapan "${deleteConvTarget?.title || ''}" dari riwayat AI Agent?`}
        confirmLabel="Ya, Hapus"
        destructive
        onCancel={() => setDeleteConvTarget(null)}
        onConfirm={async () => {
          if (!deleteConvTarget) return;
          const targetId = deleteConvTarget.conversationId;
          await deleteAiConversation(targetId);
          setConversations((prev) => prev.filter((c) => c.conversationId !== targetId));
          if (targetId === activeConvId) {
            setActiveConvId(createLocalId('conv'));
            setIsPersistedConv(false);
            setMessages([]);
          }
          setDeleteConvTarget(null);
          onToast('Riwayat percakapan dihapus.');
        }}
      />
    </div>
  );
}
