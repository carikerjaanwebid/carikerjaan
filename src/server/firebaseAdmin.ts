import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applicationDefault, cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

export const ADMIN_OFFICIAL_EMAIL = 'carikerjaan.web.id@gmail.com';
export const ADMIN_OFFICIAL_EMAILS = [
  'carikerjaan.web.id@gmail.com',
  'muflihalnadhie@gmail.com',
] as const;

export function isOfficialAdminEmailAddress(email?: string | null): boolean {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return false;
  return (ADMIN_OFFICIAL_EMAILS as readonly string[]).includes(normalized);
}

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));

export function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(process.cwd(), '..', 'firebase-applet-config.json'),
    path.resolve(SERVER_DIR, 'firebase-applet-config.json'),
    path.resolve(SERVER_DIR, '..', '..', 'firebase-applet-config.json'),
  ];
  for (const configPath of candidates) {
    if (fs.existsSync(configPath)) {
      const raw = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(raw) as FirebaseAppletConfig;
    }
  }
  throw new Error('firebase-applet-config.json tidak ditemukan.');
}

let cachedApp: App | null = null;

export function getFirebaseAdminApp(): App {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0];
    return cachedApp;
  }

  const appletConfig = loadFirebaseAppletConfig();
  const projectId = process.env.FIREBASE_PROJECT_ID || appletConfig.projectId;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (clientEmail && privateKey) {
    cachedApp = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    });
  } else {
    cachedApp = initializeApp({
      credential: applicationDefault(),
      projectId,
    });
  }

  return cachedApp;
}

export function getAdminFirestore(): Firestore {
  const app = getFirebaseAdminApp();
  const appletConfig = loadFirebaseAppletConfig();
  if (appletConfig.firestoreDatabaseId) {
    return getFirestore(app, appletConfig.firestoreDatabaseId);
  }
  return getFirestore(app);
}

export async function verifyFirebaseIdToken(bearerHeader?: string): Promise<DecodedIdToken> {
  if (!bearerHeader || !bearerHeader.startsWith('Bearer ')) {
    throw new Error('Token autentikasi tidak ditemukan.');
  }
  const token = bearerHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new Error('Token autentikasi kosong.');
  }
  const app = getFirebaseAdminApp();
  return getAuth(app).verifyIdToken(token);
}

export function isDecodedTokenOfficialAdmin(decoded: DecodedIdToken): boolean {
  return (
    Boolean(decoded.email_verified) &&
    isOfficialAdminEmailAddress(decoded.email)
  );
}

export async function trySetAdminClaims(uid: string): Promise<{ updated: boolean; reason?: string }> {
  try {
    const app = getFirebaseAdminApp();
    await getAuth(app).setCustomUserClaims(uid, { admin: true, role: 'admin' });
    return { updated: true };
  } catch (err) {
    return {
      updated: false,
      reason: err instanceof Error ? err.message : 'IAM Firebase Auth Admin belum aktif.',
    };
  }
}
