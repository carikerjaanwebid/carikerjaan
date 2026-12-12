import fs from 'node:fs';
import path from 'node:path';
import { applicationDefault, cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const ADMIN_OFFICIAL_EMAILS = [
  'carikerjaan.web.id@gmail.com',
  'muflihalnadhie@gmail.com',
];

function loadConfig(): { projectId: string } {
  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(process.cwd(), '..', 'firebase-applet-config.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8')) as { projectId: string };
    }
  }
  return { projectId: process.env.FIREBASE_PROJECT_ID || 'carikerjaanwebid-e84fc' };
}

function getAdminApp(): App {
  const existing = getApps();
  if (existing.length > 0) return existing[0];
  const cfg = loadConfig();
  const projectId = process.env.FIREBASE_PROJECT_ID || cfg.projectId;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (clientEmail && privateKey) {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  }
  return initializeApp({
    credential: applicationDefault(),
    projectId,
  });
}

interface ServerlessRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Metode tidak diizinkan.' });
    return;
  }

  const rawAuth = req.headers.authorization;
  const bearerHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  if (!bearerHeader || !bearerHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token autentikasi tidak ditemukan.' });
    return;
  }

  const idToken = bearerHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Token autentikasi kosong.' });
    return;
  }

  try {
    const app = getAdminApp();
    const auth = getAuth(app);
    const decoded = await auth.verifyIdToken(idToken);
    const isOfficial =
      Boolean(decoded.email_verified) &&
      ADMIN_OFFICIAL_EMAILS.includes(String(decoded.email || '').trim().toLowerCase());

    if (!isOfficial) {
      res.status(403).json({
        error: 'Akses ditolak. Akun bukan administrator resmi CariKerjaan.web.id.',
      });
      return;
    }

    let claimsUpdated = false;
    let note: string | null = null;
    try {
      await auth.setCustomUserClaims(decoded.uid, { admin: true, role: 'admin' });
      claimsUpdated = true;
    } catch (err) {
      note = err instanceof Error ? err.message : 'IAM custom claims belum tersedia.';
    }

    res.status(200).json({
      ok: true,
      admin: true,
      claimsUpdated,
      note,
    });
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Verifikasi token gagal.',
    });
  }
}
