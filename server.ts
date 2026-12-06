import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import {
  ADMIN_OFFICIAL_EMAIL,
  getAdminFirestore,
  trySetAdminClaims,
  verifyFirebaseIdToken,
} from './src/server/firebaseAdmin.ts';
import {
  generateDynamicSitemapEntries,
  resolveDynamicRouteSeo,
} from './src/server/publicData.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSsrMetadataIntoHtml,
} from './src/server/seo.ts';

interface RateBucket {
  count: number;
  resetAt: number;
}

interface PendingOtpEntry {
  hash: string;
  phone: string;
  uid: string;
  expiresAt: number;
  resendAvailableAt: number;
  attempts: number;
}

const rateBuckets = new Map<string, RateBucket>();
const pendingOtps = new Map<string, PendingOtpEntry>();
const EPHEMERAL_OTP_SECRET = crypto.randomBytes(32).toString('hex');

function getOtpSecret(): string {
  return process.env.OTP_SECRET || EPHEMERAL_OTP_SECRET;
}

function normalizeServerWhatsapp(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function hashOtpCode(uid: string, phone: string, code: string): string {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${uid}:${phone}:${code}`)
    .digest('hex');
}

function signOtpReceipt(uid: string, phone: string): string {
  const issuedAt = Date.now();
  const payload = `${uid}:${phone}:${issuedAt}`;
  const sig = crypto.createHmac('sha256', getOtpSecret()).update(payload).digest('hex');
  return `${Buffer.from(payload).toString('base64url')}.${sig}`;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const existing = rateBuckets.get(key);

    if (!existing || existing.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      res.status(429).json({
        error: 'Terlalu banyak permintaan dalam waktu singkat. Silakan coba lagi sebentar.',
      });
      return;
    }

    existing.count += 1;
    next();
  };
}

export async function createServerApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'carikerjaan.web.id',
      timestamp: new Date().toISOString(),
    });
  });

  app.post(
    '/api/admin/sync-claims',
    createRateLimiter(20, 60_000),
    async (req, res) => {
      try {
        const decoded = await verifyFirebaseIdToken(req.headers.authorization);
        const isOfficial =
          Boolean(decoded.email_verified) &&
          String(decoded.email || '').toLowerCase() === ADMIN_OFFICIAL_EMAIL;
        if (!isOfficial) {
          res.status(403).json({
            error: 'Akses ditolak. Akun bukan administrator resmi.',
          });
          return;
        }
        const claimResult = await trySetAdminClaims(decoded.uid);
        res.json({
          ok: true,
          admin: true,
          claimsUpdated: claimResult.updated,
          note: claimResult.reason || null,
        });
      } catch (err) {
        res.status(401).json({
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
      }
    }
  );

  app.post(
    '/api/otp/send',
    createRateLimiter(6, 60_000),
    async (req, res) => {
      try {
        const decoded = await verifyFirebaseIdToken(req.headers.authorization);
        const body = (req.body || {}) as { phone?: string; role?: string; name?: string };
        const normalizedPhone = normalizeServerWhatsapp(body.phone || '');

        if (!normalizedPhone || normalizedPhone.length < 10 || normalizedPhone.length > 15 || !normalizedPhone.startsWith('628')) {
          res.status(400).json({
            error: 'Nomor WhatsApp Indonesia tidak valid. Gunakan awalan 08xx atau 628xx.',
          });
          return;
        }

        const fonnteToken = (process.env.FONNTE_TOKEN || '').trim();
        if (!fonnteToken) {
          res.status(503).json({
            error:
              'Layanan OTP WhatsApp belum dikonfigurasi pada server (FONNTE_TOKEN belum diatur di environment secrets).',
          });
          return;
        }

        const key = `${decoded.uid}:${normalizedPhone}`;
        const now = Date.now();
        const prev = pendingOtps.get(key);
        if (prev && prev.resendAvailableAt > now) {
          const waitSec = Math.ceil((prev.resendAvailableAt - now) / 1000);
          res.status(429).json({
            error: `Harap tunggu ${waitSec} detik sebelum meminta kode OTP baru.`,
            retryAfterSeconds: waitSec,
          });
          return;
        }

        let firestoreName = '';
        try {
          const adminDb = getAdminFirestore();
          const profileCollection = body.role === 'employer' ? 'employers' : 'jobSeekers';
          const [profileDoc, userDoc] = await Promise.all([
            adminDb.collection(profileCollection).doc(decoded.uid).get(),
            adminDb.collection('users').doc(decoded.uid).get(),
          ]);
          const pData = profileDoc.data();
          const uData = userDoc.data();
          firestoreName = String(
            (body.role === 'employer' ? pData?.companyName : pData?.fullName) ||
              uData?.displayName ||
              ''
          ).trim();
        } catch {
          firestoreName = '';
        }

        const submittedName = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
        const tokenName = typeof decoded.name === 'string' ? decoded.name.trim().slice(0, 100) : '';
        const resolvedName =
          submittedName ||
          firestoreName ||
          tokenName ||
          (body.role === 'employer' ? 'Perusahaan' : 'Pelamar');

        const code = String(crypto.randomInt(1000, 10000));
        const message = [
          `Kode OTP Pendaftaran www.carikerjaan.web.id (${resolvedName}):`,
          '',
          `*${code}*`,
          '',
          'Kode berlaku selama 5 menit. Demi keamanan akun Anda, jangan bagikan kode ini kepada siapa pun.',
          '',
          'carikerjaan.web.id',
        ].join('\n');

        const formPayload = new URLSearchParams();
        formPayload.set('target', normalizedPhone);
        formPayload.set('message', message);
        formPayload.set('countryCode', '62');

        const fonnteResp = await fetch('https://api.fonnte.com/send', {
          method: 'POST',
          headers: {
            Authorization: fonnteToken,
          },
          body: formPayload,
        });

        const fonnteJson = (await fonnteResp.json().catch(() => ({}))) as {
          status?: boolean;
          reason?: string;
          detail?: string;
        };

        if (!fonnteResp.ok || fonnteJson.status === false) {
          res.status(502).json({
            error:
              fonnteJson.reason ||
              fonnteJson.detail ||
              'Gagal mengirim pesan OTP melalui gateway WhatsApp Fonnte.',
          });
          return;
        }

        pendingOtps.set(key, {
          hash: hashOtpCode(decoded.uid, normalizedPhone, code),
          phone: normalizedPhone,
          uid: decoded.uid,
          expiresAt: now + 5 * 60_000,
          resendAvailableAt: now + 45_000,
          attempts: 0,
        });

        res.json({
          ok: true,
          phone: normalizedPhone,
          expiresInSeconds: 300,
          resendInSeconds: 45,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Autentikasi gagal.';
        const status = message.toLowerCase().includes('token') || message.toLowerCase().includes('autentikasi') ? 401 : 500;
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/otp/verify',
    createRateLimiter(12, 60_000),
    async (req, res) => {
      try {
        const decoded = await verifyFirebaseIdToken(req.headers.authorization);
        const body = (req.body || {}) as { phone?: string; code?: string };
        const normalizedPhone = normalizeServerWhatsapp(body.phone || '');
        const cleanCode = String(body.code || '').replace(/\D/g, '');

        if (!/^\d{4}$/.test(cleanCode)) {
          res.status(400).json({ error: 'Kode OTP harus berupa 4 digit angka.' });
          return;
        }

        const key = `${decoded.uid}:${normalizedPhone}`;
        const entry = pendingOtps.get(key);
        const now = Date.now();

        if (!entry) {
          res.status(400).json({
            error: 'Kode OTP belum diminta atau sudah kedaluwarsa. Silakan kirim ulang kode.',
          });
          return;
        }

        if (entry.expiresAt < now) {
          pendingOtps.delete(key);
          res.status(400).json({
            error: 'Kode OTP sudah kedaluwarsa (lebih dari 5 menit). Silakan minta kode baru.',
          });
          return;
        }

        if (entry.attempts >= 5) {
          pendingOtps.delete(key);
          res.status(429).json({
            error: 'Terlalu banyak percobaan OTP yang salah. Silakan minta kode OTP baru.',
          });
          return;
        }

        const expectedHash = Buffer.from(entry.hash, 'hex');
        const actualHash = Buffer.from(hashOtpCode(decoded.uid, normalizedPhone, cleanCode), 'hex');
        const isMatch =
          expectedHash.length === actualHash.length &&
          crypto.timingSafeEqual(expectedHash, actualHash);

        if (!isMatch) {
          entry.attempts += 1;
          const remaining = Math.max(0, 5 - entry.attempts);
          res.status(400).json({
            error:
              remaining > 0
                ? `Kode OTP tidak sesuai. Sisa percobaan: ${remaining} kali.`
                : 'Kode OTP tidak sesuai dan batas percobaan habis. Silakan minta kode baru.',
          });
          return;
        }

        pendingOtps.delete(key);
        res.json({
          ok: true,
          verified: true,
          phone: normalizedPhone,
          verificationToken: signOtpReceipt(decoded.uid, normalizedPhone),
        });
      } catch (err) {
        res.status(401).json({
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
      }
    }
  );

  app.post(
    '/api/reports/verify',
    createRateLimiter(10, 60_000),
    (req, res) => {
      const { companyId } = req.body as { companyId?: string };
      const valid = typeof companyId === 'string' && /^CKWI-[A-Z0-9]{8}$/.test(companyId.trim().toUpperCase());
      if (!valid) {
        res.status(400).json({ valid: false, error: 'Format ID perusahaan harus CKWI-XXXXXXXX.' });
        return;
      }
      res.json({ valid: true, companyId: companyId.trim().toUpperCase() });
    }
  );

  app.post(
    '/api/jobs/:jobId/view',
    createRateLimiter(30, 60_000),
    async (req, res) => {
      const { jobId } = req.params;
      if (!jobId || jobId.length > 128) {
        res.status(400).json({ ok: false });
        return;
      }
      try {
        const db = getAdminFirestore();
        await db.collection('jobs').doc(jobId).update({
          viewsCount: FieldValue.increment(1),
        });
      } catch {
        res.json({ ok: false });
        return;
      }
      res.json({ ok: true });
    }
  );

  app.get('/ads.txt', (_req, res) => {
    res.type('text/plain').send('google.com, pub-8960792304511896, DIRECT, f08c47fec0942fa0\n');
  });

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(buildRobotsTxt());
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const entries = await generateDynamicSitemapEntries();
    res.type('application/xml').send(buildSitemapXml(entries));
  });

  const publicDir = path.resolve(process.cwd(), 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir, { index: false, maxAge: '7d' }));
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const mod = await vite.ssrLoadModule('/src/entry-server.tsx');
        const appHtml = mod.render(url);
        const seo = await resolveDynamicRouteSeo(url);
        const finalHtml = injectSsrMetadataIntoHtml(template, appHtml, seo);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const resolveAppDir = (folder: string) => {
      const cwdCandidate = path.resolve(process.cwd(), folder);
      if (fs.existsSync(cwdCandidate)) return cwdCandidate;
      return path.resolve(process.cwd(), '..', folder);
    };
    const distDir = resolveAppDir('dist');
    const distSsrDir = resolveAppDir('dist-ssr');
    const ssrEntryFile = path.join(distSsrDir, 'entry-server.js');
    const ssrEntryPath = pathToFileURL(ssrEntryFile).href;
    app.use(express.static(distDir, { index: false }));

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
        let appHtml = '';
        if (fs.existsSync(ssrEntryFile)) {
          try {
            const mod = (await import(ssrEntryPath)) as { render: (u: string) => string };
            appHtml = mod.render(url);
          } catch (ssrErr) {
            console.error('SSR fallback to client rendering:', ssrErr);
          }
        }
        const seo = await resolveDynamicRouteSeo(url);
        const finalHtml = injectSsrMetadataIntoHtml(template, appHtml, seo);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
      } catch (err) {
        next(err);
      }
    });
  }

  return app;
}

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 3000);
  createServerApp()
    .then((app) => {
      app.listen(port, '0.0.0.0', () => {
        console.log(`Server CariKerjaan.web.id berjalan di http://0.0.0.0:${port}`);
      });
    })
    .catch((err) => {
      console.error('Gagal menjalankan server:', err);
      process.exit(1);
    });
}
