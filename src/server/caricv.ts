import { createHash } from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import { verifyFirebaseIdToken } from './firebaseAdmin.ts';
import type {
  CariCvAiAction,
  CariCvAiRequest,
  CariCvAiStructuredSuggestion,
} from '../types/caricv.ts';

export const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
export const GROQ_MODELS_URL = 'https://api.groq.com/openai/v1/models';
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
export const PREFERRED_GROQ_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
export const GROQ_MODEL_CACHE_TTL_MS = 10 * 60_000;
export const MAX_MODEL_FALLBACK_ATTEMPTS = 4;
export const MAX_REQUEST_BYTES = 28_000;
export const MAX_INPUT_TEXT_CHARS = 3_500;
export const MAX_JOB_DESC_CHARS = 3_500;
export const GROQ_TIMEOUT_MS = 30_000;

const ALLOWED_MODEL_ID_RE = /^[a-zA-Z0-9._:/-]{3,80}$/;
const NON_CHAT_MODEL_RE =
  /whisper|tts|orpheus|guard|safeguard|embed|rerank|moderation|playai|compound/i;

const ALLOWED_ACTIONS = new Set<CariCvAiAction>([
  'generate_summary',
  'generate_experience',
  'generate_education',
  'generate_skills',
  'generate_achievements',
  'fix_grammar',
  'professionalize_text',
  'generate_full_cv',
  'optimize_for_position',
  'tailor_to_job',
  'review_cv',
  'generate_cover_letter',
]);

const ACTION_MAX_TOKENS: Record<CariCvAiAction, number> = {
  generate_summary: 1000,
  generate_experience: 1100,
  generate_education: 800,
  generate_skills: 1000,
  generate_achievements: 1100,
  fix_grammar: 1200,
  professionalize_text: 1200,
  generate_full_cv: 2800,
  optimize_for_position: 2600,
  tailor_to_job: 2800,
  review_cv: 1800,
  generate_cover_letter: 1800,
};

interface UidBucket {
  count: number;
  resetAt: number;
}

const uidRateBuckets = new Map<string, UidBucket>();

export function checkUidRateLimit(uid: string, maxRequests = 15, windowMs = 60_000): boolean {
  const now = Date.now();
  const existing = uidRateBuckets.get(uid);
  if (!existing || existing.resetAt <= now) {
    uidRateBuckets.set(uid, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

interface GroqModelCache {
  keyHash: string;
  availableModels: string[];
  resolvedModel: string | null;
  expiresAt: number;
}

let groqModelCache: GroqModelCache | null = null;

function hashApiKey(apiKey: string): string {
  return createHash('sha256').update(apiKey).digest('hex');
}

export function clearGroqModelCache(): void {
  groqModelCache = null;
}

export function getGroqModel(): string {
  const raw = String(process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  if (!ALLOWED_MODEL_ID_RE.test(raw)) {
    return DEFAULT_GROQ_MODEL;
  }
  return raw;
}

function getEffectiveGroqModel(): string {
  const configured = getGroqModel();
  const apiKey = String(process.env.GROQ_API_KEY || '').trim();
  if (!apiKey || !groqModelCache) return configured;
  if (groqModelCache.keyHash === hashApiKey(apiKey) && groqModelCache.expiresAt > Date.now()) {
    if (groqModelCache.resolvedModel) {
      return groqModelCache.resolvedModel;
    }
  }
  return configured;
}

export function isGroqConfigured(): boolean {
  return Boolean(String(process.env.GROQ_API_KEY || '').trim());
}

function rankGroqChatModels(modelIds: string[], configuredModel: string): string[] {
  const unique = Array.from(new Set(modelIds));
  const priorityOrder = [configuredModel, ...PREFERRED_GROQ_MODELS];

  const getScore = (id: string): number => {
    const idx = priorityOrder.indexOf(id);
    if (idx !== -1) return idx;
    if (/llama|qwen|gpt-oss|gemma|mixtral/i.test(id)) return 10;
    return 20;
  };

  return unique.sort((a, b) => {
    const diff = getScore(a) - getScore(b);
    if (diff !== 0) return diff;
    return a.localeCompare(b);
  });
}

export async function discoverAvailableGroqModels(
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
  forceRefresh = false
): Promise<string[]> {
  const keyHash = hashApiKey(apiKey);
  const now = Date.now();
  if (
    !forceRefresh &&
    groqModelCache &&
    groqModelCache.keyHash === keyHash &&
    groqModelCache.expiresAt > now &&
    groqModelCache.availableModels.length > 0
  ) {
    return groqModelCache.availableModels;
  }

  let resp: globalThis.Response;
  try {
    resp = await fetchImpl(GROQ_MODELS_URL, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(Math.min(GROQ_TIMEOUT_MS, 10_000)),
    });
  } catch {
    return [];
  }

  if (!resp.ok) {
    return [];
  }

  try {
    const data = (await resp.json()) as {
      data?: Array<{ id?: unknown; active?: unknown }>;
    };
    const rawModels = Array.isArray(data?.data) ? data.data : [];
    const chatModels = rawModels
      .filter((item) => item && item.active !== false && typeof item.id === 'string')
      .map((item) => String(item.id).trim())
      .filter((id) => ALLOWED_MODEL_ID_RE.test(id) && !NON_CHAT_MODEL_RE.test(id));

    const ranked = rankGroqChatModels(chatModels, getGroqModel());
    groqModelCache = {
      keyHash,
      availableModels: ranked,
      resolvedModel:
        groqModelCache &&
        groqModelCache.keyHash === keyHash &&
        groqModelCache.resolvedModel &&
        ranked.includes(groqModelCache.resolvedModel)
          ? groqModelCache.resolvedModel
          : null,
      expiresAt: now + GROQ_MODEL_CACHE_TTL_MS,
    };
    return ranked;
  } catch {
    return [];
  }
}

function isModelUnavailableError(status: number, code: string, message: string): boolean {
  if (status === 404) return true;
  if (code === 'model_not_found' || code === 'model_decommissioned') return true;
  return /does not exist|do not have access|model.*not found|decommissioned|has been deprecated/i.test(
    message
  );
}

function isResponseFormatUnsupportedError(status: number, message: string): boolean {
  return status === 400 && /response_format|json_object|json mode/i.test(message);
}

export class CariCvHttpError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/\u0000/g, '').trim().slice(0, maxLen);
}

function cleanStringArray(val: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanText(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizeCvContext(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, unknown>;
  const personalRaw =
    src.personal && typeof src.personal === 'object'
      ? (src.personal as Record<string, unknown>)
      : {};
  const experiences = Array.isArray(src.experiences)
    ? src.experiences.slice(0, 8).map((item) => {
        const exp = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          id: cleanText(exp.id, 64),
          role: cleanText(exp.role, 120),
          company: cleanText(exp.company, 120),
          location: cleanText(exp.location, 100),
          startDate: cleanText(exp.startDate, 30),
          endDate: exp.current ? 'Sekarang' : cleanText(exp.endDate, 30),
          description: cleanText(exp.description, 1000),
        };
      })
    : [];
  const educations = Array.isArray(src.educations)
    ? src.educations.slice(0, 6).map((item) => {
        const edu = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          id: cleanText(edu.id, 64),
          institution: cleanText(edu.institution, 120),
          degree: cleanText(edu.degree, 80),
          fieldOfStudy: cleanText(edu.fieldOfStudy, 100),
          startDate: cleanText(edu.startDate, 30),
          endDate: cleanText(edu.endDate, 30),
          gpa: cleanText(edu.gpa, 20),
          description: cleanText(edu.description, 600),
        };
      })
    : [];
  const achievements = Array.isArray(src.achievements)
    ? src.achievements.slice(0, 8).map((item) => {
        const ach = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          title: cleanText(ach.title, 120),
          issuer: cleanText(ach.issuer, 100),
          year: cleanText(ach.year, 20),
          description: cleanText(ach.description, 400),
        };
      })
    : [];

  return {
    targetPosition: cleanText(src.targetPosition, 120),
    targetCompany: cleanText(src.targetCompany, 120),
    personal: {
      fullName: cleanText(personalRaw.fullName, 120),
      headline: cleanText(personalRaw.headline, 120),
      location: cleanText(personalRaw.location, 120),
      email: cleanText(personalRaw.email, 160),
      phone: cleanText(personalRaw.phone, 30),
    },
    summary: cleanText(src.summary, 1200),
    experiences,
    educations,
    skills: cleanStringArray(src.skills, 25, 60),
    skillsSummary: cleanText(src.skillsSummary, 600),
    achievements,
    languages: cleanStringArray(src.languages, 10, 40),
    certifications: cleanStringArray(src.certifications, 15, 120),
  };
}

export function validateCariCvAiRequest(body: unknown): {
  action: CariCvAiAction;
  targetPosition: string;
  targetCompany: string;
  jobDescription: string;
  inputText: string;
  extraNotes: string;
  contextItem: Record<string, string>;
  cv: Record<string, unknown>;
} {
  if (!body || typeof body !== 'object') {
    throw new CariCvHttpError(400, 'INVALID_BODY', 'Payload permintaan tidak valid.');
  }

  let rawBytes = 0;
  try {
    rawBytes = Buffer.byteLength(JSON.stringify(body), 'utf8');
  } catch {
    throw new CariCvHttpError(400, 'INVALID_BODY', 'Payload permintaan tidak dapat dibaca.');
  }
  if (rawBytes > MAX_REQUEST_BYTES) {
    throw new CariCvHttpError(
      413,
      'PAYLOAD_TOO_LARGE',
      'Ukuran data CV terlalu besar untuk diproses sekaligus. Ringkas teks atau deskripsi lowongan.'
    );
  }

  const reqBody = body as Partial<CariCvAiRequest>;
  const action = cleanText(reqBody.action, 40) as CariCvAiAction;
  if (!ALLOWED_ACTIONS.has(action)) {
    throw new CariCvHttpError(400, 'INVALID_ACTION', 'Fitur AI yang diminta tidak dikenali.');
  }

  const inputText = cleanText(reqBody.inputText, MAX_INPUT_TEXT_CHARS);
  const jobDescription = cleanText(reqBody.jobDescription, MAX_JOB_DESC_CHARS);
  const targetPosition = cleanText(reqBody.targetPosition, 120);
  const targetCompany = cleanText(reqBody.targetCompany, 120);
  const extraNotes = cleanText(reqBody.extraNotes, 1200);
  const cv = sanitizeCvContext(reqBody.cv);

  const rawCtx =
    reqBody.contextItem && typeof reqBody.contextItem === 'object'
      ? (reqBody.contextItem as Record<string, unknown>)
      : {};
  const contextItem: Record<string, string> = {
    role: cleanText(rawCtx.role, 120),
    company: cleanText(rawCtx.company, 120),
    startDate: cleanText(rawCtx.startDate, 30),
    endDate: cleanText(rawCtx.endDate, 30),
    institution: cleanText(rawCtx.institution, 120),
    degree: cleanText(rawCtx.degree, 80),
    fieldOfStudy: cleanText(rawCtx.fieldOfStudy, 100),
    gpa: cleanText(rawCtx.gpa, 20),
    title: cleanText(rawCtx.title, 120),
    issuer: cleanText(rawCtx.issuer, 100),
    year: cleanText(rawCtx.year, 20),
  };

  if ((action === 'fix_grammar' || action === 'professionalize_text') && !inputText) {
    throw new CariCvHttpError(
      400,
      'MISSING_TEXT',
      'Masukkan teks yang ingin diperbaiki terlebih dahulu.'
    );
  }

  if (action === 'tailor_to_job' && !jobDescription) {
    throw new CariCvHttpError(
      400,
      'MISSING_JOB_DESC',
      'Tempelkan deskripsi lowongan pekerjaan terlebih dahulu agar AI dapat menyesuaikan CV Anda.'
    );
  }

  return {
    action,
    targetPosition,
    targetCompany,
    jobDescription,
    inputText,
    extraNotes,
    contextItem,
    cv,
  };
}

export function buildCariCvSystemPrompt(): string {
  return [
    'Anda adalah mesin kecerdasan buatan CariCV resmi dari CariKerjaan.web.id, spesialis penulisan CV ATS-friendly dan surat lamaran kerja Indonesia.',
    'ATURAN WAJIB:',
    '1. Gunakan Bahasa Indonesia yang profesional, natural, ringkas, aktif, dan tidak kaku secara default.',
    '2. DILARANG KERAS mengarang, menambah, atau berasumsi tentang pengalaman kerja, nama perusahaan, jabatan, pendidikan, IPK, sertifikat, angka statistik, atau pencapaian yang TIDAK diberikan pengguna.',
    '3. Jika informasi penting belum tersedia atau masih kurang untuk menyusun hasil akurat, JANGAN mengarang — tuliskan pertanyaan singkat yang spesifik pada field "missingInfoQuestions" (maksimal 4 pertanyaan) agar pengguna dapat melengkapinya.',
    '4. Hindari kalimat berulang, basa-basi, dan deskripsi yang terlalu panjang. Hasil harus langsung siap ditempelkan ke dalam CV.',
    '5. Balas HANYA dengan JSON valid sesuai skema yang diminta, tanpa teks tambahan di luar JSON dan tanpa markdown code fences.',
  ].join('\n');
}

function buildActionPrompt(payload: ReturnType<typeof validateCariCvAiRequest>): string {
  const { action, targetPosition, targetCompany, jobDescription, inputText, extraNotes, contextItem, cv } =
    payload;

  const baseData = JSON.stringify(
    {
      targetPosition: targetPosition || cv.targetPosition || '',
      targetCompany: targetCompany || cv.targetCompany || '',
      extraNotes,
      contextItem,
      cv,
      inputText,
      jobDescription,
    },
    null,
    0
  );

  const schemaMap: Record<CariCvAiAction, string> = {
    generate_summary:
      'Susun ringkasan profil profesional 2–4 kalimat yang padat dan relevan dengan posisi tujuan. Jika profil/keahlian/pengalaman belum cukup, isi missingInfoQuestions.\nSkema JSON: { "headline": string, "summary": string, "missingInfoQuestions": string[], "notes": string }',
    generate_experience:
      'Susun deskripsi pengalaman kerja dalam 3–5 poin ringkas (diawali "- " tiap baris) menggunakan kata kerja aktif berdasarkan contextItem dan catatan pengguna. Jangan mengarang angka atau tugas fiktif. Jika tugas belum dijelaskan, isi missingInfoQuestions.\nSkema JSON: { "experienceDescription": string, "missingInfoQuestions": string[], "notes": string }',
    generate_education:
      'Susun deskripsi riwayat pendidikan singkat (1–3 kalimat atau poin "- ") yang relevan dengan posisi tujuan dari contextItem. Jangan mengarang IPK, organisasi, atau prestasi. Jika data masih minim, isi missingInfoQuestions.\nSkema JSON: { "educationDescription": string, "missingInfoQuestions": string[], "notes": string }',
    generate_skills:
      'Rapikan dan kelompokkan keahlian yang benar-benar disebutkan pengguna (boleh menyarankan istilah profesional setara yang relevan dengan posisi tujuan, beri catatan jika berupa saran). Buat ringkasan keahlian 1–2 kalimat.\nSkema JSON: { "skills": string[], "skillsSummary": string, "missingInfoQuestions": string[], "notes": string }',
    generate_achievements:
      'Susun pencapaian profesional yang rapi dan profesional berdasarkan fakta yang diberikan pengguna (extraNotes/inputText/cv). DILARANG mengarang penghargaan atau angka. Jika belum ada fakta pencapaian, kembalikan array kosong dan isi missingInfoQuestions.\nSkema JSON: { "achievements": [{ "title": string, "issuer": string, "year": string, "description": string }], "missingInfoQuestions": string[], "notes": string }',
    fix_grammar:
      'Perbaiki tata bahasa, ejaan (PUEBI/EYD), tanda baca, dan kejelasan dari inputText tanpa mengubah makna atau menambah fakta baru.\nSkema JSON: { "rewrittenText": string, "missingInfoQuestions": string[], "notes": string }',
    professionalize_text:
      'Ubah kalimat sederhana di inputText menjadi bahasa CV Indonesia yang profesional, padat, dan aktif tanpa mengarang fakta baru.\nSkema JSON: { "rewrittenText": string, "missingInfoQuestions": string[], "notes": string }',
    generate_full_cv:
      'Susun draft CV lengkap berdasarkan informasi yang tersedia di cv dan extraNotes. JANGAN mengarang perusahaan, tanggal, gelar, sertifikat, atau angka. Gunakan field missingInfoQuestions untuk menanyakan informasi penting yang belum lengkap.\nSkema JSON: { "headline": string, "summary": string, "skills": string[], "skillsSummary": string, "experienceUpdates": [{ "id": string, "role": string, "company": string, "description": string }], "educationUpdates": [{ "id": string, "institution": string, "degree": string, "description": string }], "achievements": [{ "title": string, "issuer": string, "year": string, "description": string }], "missingInfoQuestions": string[], "notes": string }',
    optimize_for_position:
      'Optimalkan ringkasan, headline, deskripsi pengalaman yang sudah ada, dan keahlian agar selaras dengan targetPosition tanpa mengarang fakta baru. Sertakan kata kunci relevan dan saran bagian yang perlu dilengkapi.\nSkema JSON: { "headline": string, "summary": string, "skills": string[], "skillsSummary": string, "experienceUpdates": [{ "id": string, "role": string, "company": string, "description": string }], "keywordMatches": string[], "missingKeywords": string[], "missingInfoQuestions": string[], "notes": string }',
    tailor_to_job:
      'Sesuaikan CV yang ada agar relevan dengan jobDescription dan targetPosition tanpa memalsukan kualifikasi atau pengalaman. Identifikasi kata kunci yang cocok dan yang belum tercantum di CV.\nSkema JSON: { "headline": string, "summary": string, "skills": string[], "skillsSummary": string, "experienceUpdates": [{ "id": string, "role": string, "company": string, "description": string }], "keywordMatches": string[], "missingKeywords": string[], "missingInfoQuestions": string[], "notes": string }',
    review_cv:
      'Analisis kualitas CV pengguna secara objektif dan berikan skor kesiapan (0–100), kelebihan, saran perbaikan konkret, dan pertanyaan klarifikasi jika ada data penting yang kosong.\nSkema JSON: { "readinessScore": number, "strengths": string[], "improvements": string[], "keywordMatches": string[], "missingKeywords": string[], "missingInfoQuestions": string[], "notes": string }',
    generate_cover_letter:
      'Buat surat lamaran kerja Bahasa Indonesia yang profesional, natural, dan siap kirim berdasarkan data CV, targetPosition, targetCompany, dan jobDescription. Jangan mengarang pengalaman atau sertifikat yang tidak ada di CV; jika nama perusahaan/posisi/kontak belum ada, gunakan placeholder jelas seperti [Nama Perusahaan] dan tuliskan di missingInfoQuestions.\nSkema JSON: { "coverLetter": string, "missingInfoQuestions": string[], "notes": string }',
  };

  return `Tugas (${action}):\n${schemaMap[action]}\n\nData Pengguna:\n${baseData}`;
}

export function extractJsonObject(rawContent: string): Record<string, unknown> {
  const trimmed = rawContent.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(unfenced);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const start = unfenced.indexOf('{');
    const end = unfenced.lastIndexOf('}');
    if (start >= 0 && end > start) {
      const slice = unfenced.slice(start, end + 1);
      const parsed = JSON.parse(slice);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    }
  }
  throw new Error('Respons AI tidak berbentuk JSON valid.');
}

export function sanitizeAiResult(
  raw: Record<string, unknown>
): CariCvAiStructuredSuggestion {
  const result: CariCvAiStructuredSuggestion = {};

  if (typeof raw.headline === 'string') result.headline = cleanText(raw.headline, 140);
  if (typeof raw.summary === 'string') result.summary = cleanText(raw.summary, 1500);
  if (typeof raw.experienceDescription === 'string') {
    result.experienceDescription = cleanText(raw.experienceDescription, 2000);
  }
  if (typeof raw.educationDescription === 'string') {
    result.educationDescription = cleanText(raw.educationDescription, 1000);
  }
  if (Array.isArray(raw.skills)) result.skills = cleanStringArray(raw.skills, 25, 60);
  if (typeof raw.skillsSummary === 'string') {
    result.skillsSummary = cleanText(raw.skillsSummary, 1000);
  }
  if (typeof raw.coverLetter === 'string') {
    result.coverLetter = cleanText(raw.coverLetter, 4500);
  }
  if (typeof raw.rewrittenText === 'string') {
    result.rewrittenText = cleanText(raw.rewrittenText, 3500);
  }
  if (typeof raw.readinessScore === 'number' && Number.isFinite(raw.readinessScore)) {
    result.readinessScore = Math.max(0, Math.min(100, Math.round(raw.readinessScore)));
  }
  if (Array.isArray(raw.strengths)) result.strengths = cleanStringArray(raw.strengths, 10, 260);
  if (Array.isArray(raw.improvements)) {
    result.improvements = cleanStringArray(raw.improvements, 12, 300);
  }
  if (Array.isArray(raw.keywordMatches)) {
    result.keywordMatches = cleanStringArray(raw.keywordMatches, 20, 60);
  }
  if (Array.isArray(raw.missingKeywords)) {
    result.missingKeywords = cleanStringArray(raw.missingKeywords, 20, 60);
  }
  if (Array.isArray(raw.missingInfoQuestions)) {
    result.missingInfoQuestions = cleanStringArray(raw.missingInfoQuestions, 5, 220);
  }
  if (typeof raw.notes === 'string') result.notes = cleanText(raw.notes, 800);

  if (Array.isArray(raw.achievements)) {
    result.achievements = raw.achievements
      .slice(0, 8)
      .map((item) => {
        const a = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          title: cleanText(a.title, 120),
          issuer: cleanText(a.issuer, 100),
          year: cleanText(a.year, 20),
          description: cleanText(a.description, 400),
        };
      })
      .filter((a) => Boolean(a.title || a.description));
  }

  if (Array.isArray(raw.experienceUpdates)) {
    result.experienceUpdates = raw.experienceUpdates
      .slice(0, 8)
      .map((item) => {
        const e = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          id: cleanText(e.id, 64),
          role: cleanText(e.role, 120),
          company: cleanText(e.company, 120),
          description: cleanText(e.description, 1500),
        };
      })
      .filter((e) => Boolean(e.description));
  }

  if (Array.isArray(raw.educationUpdates)) {
    result.educationUpdates = raw.educationUpdates
      .slice(0, 6)
      .map((item) => {
        const e = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          id: cleanText(e.id, 64),
          institution: cleanText(e.institution, 120),
          degree: cleanText(e.degree, 80),
          description: cleanText(e.description, 800),
        };
      })
      .filter((e) => Boolean(e.description));
  }

  return result;
}

export interface GroqCompletionResult {
  model: string;
  result: CariCvAiStructuredSuggestion;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

interface GroqApiErrorBody {
  error?: {
    message?: string;
    code?: string;
  };
}

async function readGroqError(resp: globalThis.Response): Promise<{ code: string; message: string }> {
  try {
    const errJson = (await resp.json()) as GroqApiErrorBody;
    return {
      code: cleanText(errJson?.error?.code, 60),
      message: cleanText(errJson?.error?.message, 180),
    };
  } catch {
    return { code: '', message: '' };
  }
}

async function sendGroqCompletionRequest(
  apiKey: string,
  model: string,
  maxTokens: number,
  systemPrompt: string,
  userPrompt: string,
  useJsonResponseFormat: boolean,
  fetchImpl: typeof fetch
): Promise<globalThis.Response> {
  const bodyPayload: Record<string, unknown> = {
    model,
    temperature: 0.35,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  };
  if (useJsonResponseFormat) {
    bodyPayload.response_format = { type: 'json_object' };
  }

  try {
    return await fetchImpl(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyPayload),
      signal: AbortSignal.timeout(GROQ_TIMEOUT_MS),
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError' || /timeout|abort/i.test(err.message));
    if (isTimeout) {
      throw new CariCvHttpError(
        504,
        'GROQ_TIMEOUT',
        'Permintaan ke Groq AI melebihi batas waktu. Silakan coba kembali sebentar lagi.'
      );
    }
    throw new CariCvHttpError(
      502,
      'GROQ_NETWORK_ERROR',
      'Gagal menghubungi server Groq AI. Periksa koneksi jaringan atau coba lagi.'
    );
  }
}

export async function callGroqForCariCv(
  payload: ReturnType<typeof validateCariCvAiRequest>,
  fetchImpl: typeof fetch = fetch
): Promise<GroqCompletionResult> {
  const apiKey = String(process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    throw new CariCvHttpError(
      503,
      'GROQ_NOT_CONFIGURED',
      'Layanan Groq AI belum dikonfigurasi pada server. Tambahkan secret GROQ_API_KEY di pengaturan environment server.'
    );
  }

  const maxTokens = ACTION_MAX_TOKENS[payload.action];
  const systemPrompt = buildCariCvSystemPrompt();
  const userPrompt = buildActionPrompt(payload);
  const keyHash = hashApiKey(apiKey);

  const candidates: string[] = [getEffectiveGroqModel()];
  const triedModels = new Set<string>();
  let refreshedModels = false;
  let lastErrorMessage = '';
  let lastStatus = 502;
  let usedModel = candidates[0];
  let resp: globalThis.Response | null = null;

  while (candidates.length > 0 && triedModels.size < MAX_MODEL_FALLBACK_ATTEMPTS) {
    const candidate = candidates.shift()!;
    if (!candidate || triedModels.has(candidate)) continue;
    triedModels.add(candidate);
    usedModel = candidate;

    let currentResp = await sendGroqCompletionRequest(
      apiKey,
      candidate,
      maxTokens,
      systemPrompt,
      userPrompt,
      true,
      fetchImpl
    );

    if (currentResp.status === 429) {
      throw new CariCvHttpError(
        429,
        'GROQ_RATE_LIMIT',
        'Batas kuota atau kecepatan permintaan Groq AI tercapai sementara. Tunggu beberapa saat lalu coba lagi.'
      );
    }

    if (currentResp.status === 401 || currentResp.status === 403) {
      throw new CariCvHttpError(
        502,
        'GROQ_AUTH_ERROR',
        'Autentikasi Groq API gagal pada server. Periksa kembali nilai GROQ_API_KEY.'
      );
    }

    if (!currentResp.ok) {
      let errInfo = await readGroqError(currentResp);

      if (isResponseFormatUnsupportedError(currentResp.status, errInfo.message)) {
        currentResp = await sendGroqCompletionRequest(
          apiKey,
          candidate,
          maxTokens,
          systemPrompt,
          userPrompt,
          false,
          fetchImpl
        );
        if (currentResp.status === 429) {
          throw new CariCvHttpError(
            429,
            'GROQ_RATE_LIMIT',
            'Batas kuota atau kecepatan permintaan Groq AI tercapai sementara. Tunggu beberapa saat lalu coba lagi.'
          );
        }
        if (currentResp.status === 401 || currentResp.status === 403) {
          throw new CariCvHttpError(
            502,
            'GROQ_AUTH_ERROR',
            'Autentikasi Groq API gagal pada server. Periksa kembali nilai GROQ_API_KEY.'
          );
        }
        if (!currentResp.ok) {
          errInfo = await readGroqError(currentResp);
        }
      }

      if (!currentResp.ok) {
        lastStatus = currentResp.status;
        lastErrorMessage = errInfo.message;

        if (isModelUnavailableError(currentResp.status, errInfo.code, errInfo.message)) {
          if (!refreshedModels) {
            refreshedModels = true;
            const discovered = await discoverAvailableGroqModels(apiKey, fetchImpl, true);
            const fallbackPool = [...discovered, ...PREFERRED_GROQ_MODELS];
            for (const nextModel of fallbackPool) {
              if (!triedModels.has(nextModel) && !candidates.includes(nextModel)) {
                candidates.push(nextModel);
              }
            }
          }
          continue;
        }

        throw new CariCvHttpError(
          502,
          'GROQ_API_ERROR',
          errInfo.message
            ? `Groq AI mengembalikan kendala: ${errInfo.message}`
            : `Groq AI mengembalikan status ${currentResp.status}. Silakan coba lagi.`
        );
      }
    }

    resp = currentResp;
    break;
  }

  if (!resp || !resp.ok) {
    throw new CariCvHttpError(
      502,
      'GROQ_MODEL_UNAVAILABLE',
      lastErrorMessage
        ? `Groq AI mengembalikan kendala: ${lastErrorMessage}`
        : `Tidak ditemukan model Groq AI yang tersedia (status ${lastStatus}).`
    );
  }

  let data: {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
  };
  try {
    data = (await resp.json()) as typeof data;
  } catch {
    throw new CariCvHttpError(
      502,
      'GROQ_BAD_RESPONSE',
      'Respons dari Groq AI tidak dapat diproses. Silakan coba kembali.'
    );
  }

  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new CariCvHttpError(
      502,
      'GROQ_EMPTY_RESPONSE',
      'Groq AI tidak mengembalikan konten. Silakan ulangi permintaan.'
    );
  }

  let parsedJson: Record<string, unknown>;
  try {
    parsedJson = extractJsonObject(content);
  } catch {
    throw new CariCvHttpError(
      502,
      'GROQ_INVALID_JSON',
      'Format hasil Groq AI kurang sesuai. Silakan tekan tombol AI sekali lagi.'
    );
  }

  const resolvedModel = cleanText(data.model, 80) || usedModel;
  groqModelCache = {
    keyHash,
    availableModels:
      groqModelCache && groqModelCache.keyHash === keyHash ? groqModelCache.availableModels : [],
    resolvedModel: usedModel,
    expiresAt: Date.now() + GROQ_MODEL_CACHE_TTL_MS,
  };

  return {
    model: resolvedModel,
    result: sanitizeAiResult(parsedJson),
    usage: data.usage
      ? {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        }
      : undefined,
  };
}

export function registerCariCvRoutes(
  app: Express,
  createRateLimiter: (
    maxRequests: number,
    windowMs: number
  ) => (req: Request, res: Response, next: NextFunction) => void
) {
  app.get(
    '/api/caricv/status',
    createRateLimiter(40, 60_000),
    async (req: Request, res: Response) => {
      try {
        await verifyFirebaseIdToken(req.headers.authorization);
      } catch (err) {
        res.status(401).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Silakan masuk akun terlebih dahulu.',
        });
        return;
      }

      res.json({
        ok: true,
        configured: isGroqConfigured(),
        model: getEffectiveGroqModel(),
        maxInputChars: MAX_INPUT_TEXT_CHARS,
      });
    }
  );

  app.post(
    '/api/caricv/ai',
    createRateLimiter(20, 60_000),
    async (req: Request, res: Response) => {
      let decoded;
      try {
        decoded = await verifyFirebaseIdToken(req.headers.authorization);
      } catch (err) {
        res.status(401).json({
          ok: false,
          code: 'UNAUTHORIZED',
          error:
            err instanceof Error
              ? err.message
              : 'Sesi login Anda tidak valid. Silakan masuk kembali.',
        });
        return;
      }

      if (!checkUidRateLimit(decoded.uid, 15, 60_000)) {
        res.status(429).json({
          ok: false,
          code: 'USER_RATE_LIMIT',
          error:
            'Terlalu banyak permintaan AI dalam 1 menit untuk akun ini. Tunggu sebentar lalu coba lagi.',
        });
        return;
      }

      let validated;
      try {
        validated = validateCariCvAiRequest(req.body);
      } catch (err) {
        const status = err instanceof CariCvHttpError ? err.status : 400;
        const code = err instanceof CariCvHttpError ? err.code : 'INVALID_INPUT';
        res.status(status).json({
          ok: false,
          code,
          error: err instanceof Error ? err.message : 'Permintaan tidak valid.',
        });
        return;
      }

      try {
        const completion = await callGroqForCariCv(validated);
        res.json({
          ok: true,
          action: validated.action,
          model: completion.model,
          result: completion.result,
          usage: completion.usage,
        });
      } catch (err) {
        const status = err instanceof CariCvHttpError ? err.status : 502;
        const code = err instanceof CariCvHttpError ? err.code : 'GROQ_ERROR';
        res.status(status).json({
          ok: false,
          code,
          error:
            err instanceof Error
              ? err.message
              : 'Terjadi kendala saat memproses permintaan Groq AI.',
        });
      }
    }
  );
}
