import type {
  CariCvAiRequest,
  CariCvAiResponse,
  CariCvStatusResponse,
} from '../types/caricv';

export async function fetchCariCvAiStatus(idToken: string): Promise<CariCvStatusResponse> {
  const resp = await fetch('/api/caricv/status', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = (await resp.json().catch(() => ({}))) as Partial<CariCvStatusResponse> & {
    error?: string;
  };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Gagal memeriksa status layanan AI.');
  }
  return {
    ok: true,
    configured: Boolean(data.configured),
    model: String(data.model || ''),
    maxInputChars: Number(data.maxInputChars || 3500),
  };
}

export async function callCariCvAi(
  idToken: string,
  payload: CariCvAiRequest
): Promise<CariCvAiResponse> {
  const resp = await fetch('/api/caricv/ai', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await resp.json().catch(() => ({}))) as Partial<CariCvAiResponse>;
  if (!resp.ok || !data.ok || !data.result) {
    throw new Error(
      data.error || 'Groq AI sedang tidak dapat merespons. Silakan coba lagi sebentar.'
    );
  }
  return data as CariCvAiResponse;
}
