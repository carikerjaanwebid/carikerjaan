import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AiActivityLogItem,
  AiChatMessageItem,
  AiConversationItem,
  AiPendingConfirmation,
  AiSettingsConfig,
  AiStreamEvent,
  GroqModelInfo,
} from '../types/models';

export const DEFAULT_AI_SETTINGS: AiSettingsConfig = {
  enabled: true,
  model: 'llama-3.3-70b-versatile',
  maxTokens: 4096,
  temperature: 0.25,
  systemInstructions: '',
  totalRequests: 0,
  totalTokens: 0,
  lastTestedAt: '',
  lastTestStatus: '',
  updatedAt: '',
};

function toIso(val: unknown): string {
  if (!val) return '';
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (
    typeof val === 'object' &&
    val !== null &&
    'toDate' in val &&
    typeof (val as { toDate: () => Date }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return '';
}

async function getAdminIdToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sesi administrator belum masuk.');
  }
  return user.getIdToken();
}

export async function getAiSettings(): Promise<AiSettingsConfig> {
  try {
    const snap = await getDoc(doc(db, 'aiSettings', 'config'));
    if (!snap.exists()) {
      return { ...DEFAULT_AI_SETTINGS };
    }
    const d = snap.data();
    return {
      enabled: d.enabled !== false,
      model: String(d.model || DEFAULT_AI_SETTINGS.model),
      maxTokens: Number(d.maxTokens || DEFAULT_AI_SETTINGS.maxTokens),
      temperature: typeof d.temperature === 'number' ? d.temperature : DEFAULT_AI_SETTINGS.temperature,
      systemInstructions: String(d.systemInstructions || ''),
      totalRequests: Number(d.totalRequests || 0),
      totalTokens: Number(d.totalTokens || 0),
      lastTestedAt: d.lastTestedAt ? String(d.lastTestedAt) : '',
      lastTestStatus: (d.lastTestStatus || '') as AiSettingsConfig['lastTestStatus'],
      updatedAt: toIso(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'aiSettings/config');
  }
}

export async function saveAiSettings(settings: AiSettingsConfig): Promise<void> {
  try {
    const existing = await getDoc(doc(db, 'aiSettings', 'config'));
    const payload = {
      enabled: Boolean(settings.enabled),
      model: settings.model.trim().slice(0, 120) || DEFAULT_AI_SETTINGS.model,
      maxTokens: Math.max(256, Math.min(32768, Math.round(Number(settings.maxTokens || 4096)))),
      temperature: Math.max(0, Math.min(1.5, Number(settings.temperature ?? 0.25))),
      systemInstructions: (settings.systemInstructions || '').trim().slice(0, 4000),
      totalRequests: existing.exists() ? Number(existing.data().totalRequests || 0) : Number(settings.totalRequests || 0),
      totalTokens: existing.exists() ? Number(existing.data().totalTokens || 0) : Number(settings.totalTokens || 0),
      lastTestedAt: (settings.lastTestedAt || '').slice(0, 60),
      lastTestStatus: (settings.lastTestStatus || '') as AiSettingsConfig['lastTestStatus'],
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'aiSettings', 'config'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'aiSettings/config');
  }
}

export async function listAiConversations(): Promise<AiConversationItem[]> {
  try {
    const q = query(
      collection(db, 'aiConversations'),
      orderBy('updatedAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        conversationId: String(data.conversationId || d.id),
        adminId: String(data.adminId || ''),
        title: String(data.title || 'Percakapan Baru'),
        messages: Array.isArray(data.messages) ? (data.messages as AiChatMessageItem[]) : [],
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'aiConversations');
  }
}

function sanitizeMessagesForFirestore(messages: AiChatMessageItem[]): AiChatMessageItem[] {
  return messages.slice(-100).map((m) => {
    const clean: AiChatMessageItem = {
      id: String(m.id || `${Date.now()}`),
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.content || '').slice(0, 8000),
      createdAt: m.createdAt || new Date().toISOString(),
    };
    if (m.model) clean.model = String(m.model).slice(0, 120);
    if (typeof m.tokensUsed === 'number') clean.tokensUsed = m.tokensUsed;
    if (Array.isArray(m.toolsUsed) && m.toolsUsed.length > 0) clean.toolsUsed = m.toolsUsed.slice(0, 30);
    if (Array.isArray(m.changedTargets) && m.changedTargets.length > 0) clean.changedTargets = m.changedTargets.slice(0, 30);
    if (Array.isArray(m.toolTrace) && m.toolTrace.length > 0) clean.toolTrace = m.toolTrace.slice(0, 25);
    if (Array.isArray(m.pendingConfirmations) && m.pendingConfirmations.length > 0) {
      clean.pendingConfirmations = m.pendingConfirmations.slice(0, 20);
    }
    if (m.confirmationResolved) clean.confirmationResolved = m.confirmationResolved;
    return clean;
  });
}

export async function saveAiConversation(params: {
  conversationId: string;
  adminId: string;
  title: string;
  messages: AiChatMessageItem[];
  isNew: boolean;
}): Promise<void> {
  const path = `aiConversations/${params.conversationId}`;
  const cleanTitle = (params.title || 'Percakapan Baru').trim().slice(0, 160) || 'Percakapan Baru';
  const cleanMessages = sanitizeMessagesForFirestore(params.messages);

  try {
    const ref = doc(db, 'aiConversations', params.conversationId);
    if (params.isNew) {
      await setDoc(ref, {
        conversationId: params.conversationId,
        adminId: params.adminId,
        title: cleanTitle,
        messages: cleanMessages,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, {
          conversationId: params.conversationId,
          adminId: params.adminId,
          title: cleanTitle,
          messages: cleanMessages,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          title: cleanTitle,
          messages: cleanMessages,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteAiConversation(conversationId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'aiConversations', conversationId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `aiConversations/${conversationId}`);
  }
}

export async function listAiActivityLogs(limitCount = 100): Promise<AiActivityLogItem[]> {
  try {
    const q = query(
      collection(db, 'aiActivityLogs'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        adminUid: String(data.adminUid || ''),
        adminEmail: String(data.adminEmail || ''),
        conversationId: data.conversationId ? String(data.conversationId) : '',
        prompt: String(data.prompt || ''),
        model: String(data.model || ''),
        toolsExecuted: Array.isArray(data.toolsExecuted) ? data.toolsExecuted.map(String) : [],
        changedTargets: Array.isArray(data.changedTargets) ? data.changedTargets.map(String) : [],
        status: (data.status || 'success') as AiActivityLogItem['status'],
        errorMessage: data.errorMessage ? String(data.errorMessage) : '',
        summary: String(data.summary || ''),
        tokensUsed: typeof data.tokensUsed === 'number' ? data.tokensUsed : 0,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'aiActivityLogs');
  }
}

export async function fetchAiModelsStatus(): Promise<{
  groqConfigured: boolean;
  models: GroqModelInfo[];
}> {
  const token = await getAdminIdToken();
  const resp = await fetch('/api/admin/ai/models', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = (await resp.json()) as {
    ok?: boolean;
    groqConfigured?: boolean;
    models?: GroqModelInfo[];
    error?: string;
  };
  if (!resp.ok) {
    throw new Error(json.error || 'Gagal memuat status Groq API.');
  }
  return {
    groqConfigured: Boolean(json.groqConfigured),
    models: Array.isArray(json.models) ? json.models : [],
  };
}

export async function testAiGroqConnection(model?: string): Promise<{
  ok: boolean;
  model: string;
  latencyMs: number;
  message: string;
  suggestedModel?: string;
  availableModels?: string[];
}> {
  const token = await getAdminIdToken();
  const resp = await fetch('/api/admin/ai/test', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ model }),
  });
  const json = (await resp.json()) as {
    ok?: boolean;
    model?: string;
    latencyMs?: number;
    message?: string;
    suggestedModel?: string;
    availableModels?: string[];
    error?: string;
  };
  return {
    ok: Boolean(json.ok),
    model: json.model || model || '',
    latencyMs: Number(json.latencyMs || 0),
    message: json.message || json.error || 'Gagal menguji koneksi Groq.',
    suggestedModel: json.suggestedModel,
    availableModels: Array.isArray(json.availableModels) ? json.availableModels : undefined,
  };
}

export async function streamAiAgentChat(params: {
  prompt: string;
  conversationId: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  signal: AbortSignal;
  onEvent: (event: AiStreamEvent) => void;
}): Promise<void> {
  const token = await getAdminIdToken();
  const resp = await fetch('/api/admin/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      prompt: params.prompt,
      conversationId: params.conversationId,
      history: params.history,
    }),
    signal: params.signal,
  });

  if (!resp.ok) {
    const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(errJson.error || `Gagal menjalankan AI Agent (HTTP ${resp.status}).`);
  }

  if (!resp.body) {
    throw new Error('Streaming response tidak tersedia dari server.');
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newlineIndex = buffer.indexOf('\n');
    while (newlineIndex !== -1) {
      const line = buffer.slice(0, newlineIndex).trim();
      buffer = buffer.slice(newlineIndex + 1);
      if (line) {
        try {
          const parsed = JSON.parse(line) as AiStreamEvent;
          params.onEvent(parsed);
        } catch {
          // ignore malformed line chunk
        }
      }
      newlineIndex = buffer.indexOf('\n');
    }
  }

  const tail = buffer.trim();
  if (tail) {
    try {
      const parsed = JSON.parse(tail) as AiStreamEvent;
      params.onEvent(parsed);
    } catch {
      // ignore
    }
  }
}

export async function submitAiConfirmationDecision(params: {
  decision: 'approve' | 'cancel';
  conversationId: string;
  items: AiPendingConfirmation[];
}): Promise<{
  ok: boolean;
  cancelled?: boolean;
  summary: string;
  results: Array<{ ok: boolean; toolName: string; error?: string; changedTarget?: string }>;
}> {
  const token = await getAdminIdToken();
  const resp = await fetch('/api/admin/ai/confirm', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  });
  const json = (await resp.json()) as {
    ok?: boolean;
    cancelled?: boolean;
    summary?: string;
    error?: string;
    results?: Array<{ ok: boolean; toolName: string; error?: string; changedTarget?: string }>;
  };
  if (!resp.ok && !json.summary) {
    throw new Error(json.error || 'Gagal memproses konfirmasi aksi.');
  }
  return {
    ok: Boolean(json.ok),
    cancelled: json.cancelled,
    summary: json.summary || 'Keputusan konfirmasi telah diproses.',
    results: Array.isArray(json.results) ? json.results : [],
  };
}
