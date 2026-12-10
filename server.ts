import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import {
  ADMIN_OFFICIAL_EMAIL,
  getAdminFirestore,
  trySetAdminClaims,
  verifyFirebaseIdToken,
} from './src/server/firebaseAdmin.ts';
import {
  executeConfirmedDestructiveActions,
  getGroqModelsCatalog,
  runCarikerjaanAiAgent,
  testGroqConnection,
  type AgentChatHistoryItem,
} from './src/server/ai/groqAgent.ts';
import type { PendingConfirmationItem } from './src/server/ai/tools.ts';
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

const rateBuckets = new Map<string, RateBucket>();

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

class AdminHttpAuthError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function authenticateOfficialAdminRequest(req: Request): Promise<{
  uid: string;
  email: string;
  idToken: string;
}> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AdminHttpAuthError(401, 'Token autentikasi tidak ditemukan.');
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    throw new AdminHttpAuthError(401, 'Token autentikasi kosong.');
  }
  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(authHeader);
  } catch (err) {
    throw new AdminHttpAuthError(
      401,
      err instanceof Error ? err.message : 'Autentikasi Firebase gagal.'
    );
  }
  const isOfficial =
    Boolean(decoded.email_verified) &&
    String(decoded.email || '').toLowerCase() === ADMIN_OFFICIAL_EMAIL;
  if (!isOfficial) {
    throw new AdminHttpAuthError(
      403,
      'Akses ditolak. Hanya akun administrator resmi terverifikasi yang diizinkan.'
    );
  }
  return {
    uid: decoded.uid,
    email: String(decoded.email || ADMIN_OFFICIAL_EMAIL),
    idToken,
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
        const admin = await authenticateOfficialAdminRequest(req);
        const claimResult = await trySetAdminClaims(admin.uid);
        res.json({
          ok: true,
          admin: true,
          claimsUpdated: claimResult.updated,
          note: claimResult.reason || null,
        });
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
      }
    }
  );

  app.get(
    '/api/admin/ai/models',
    createRateLimiter(30, 60_000),
    async (req, res) => {
      try {
        await authenticateOfficialAdminRequest(req);
        const catalog = await getGroqModelsCatalog();
        res.json({
          ok: true,
          groqConfigured: catalog.groqConfigured,
          models: catalog.models,
        });
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
      }
    }
  );

  app.post(
    '/api/admin/ai/test',
    createRateLimiter(12, 60_000),
    async (req, res) => {
      try {
        const admin = await authenticateOfficialAdminRequest(req);
        const body = (req.body || {}) as { model?: string };
        const result = await testGroqConnection({
          idToken: admin.idToken,
          model: typeof body.model === 'string' ? body.model : undefined,
        });
        res.status(result.ok ? 200 : 400).json(result);
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
      }
    }
  );

  app.post(
    '/api/admin/ai/chat',
    createRateLimiter(25, 60_000),
    async (req, res) => {
      let admin;
      try {
        admin = await authenticateOfficialAdminRequest(req);
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
        return;
      }

      const body = (req.body || {}) as {
        prompt?: string;
        conversationId?: string;
        history?: AgentChatHistoryItem[];
      };

      const prompt = typeof body.prompt === 'string' ? body.prompt : '';
      if (!prompt.trim()) {
        res.status(400).json({ error: 'Instruksi prompt wajib diisi.' });
        return;
      }

      res.status(200);
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      const abortController = new AbortController();
      req.on('close', () => {
        if (!res.writableEnded) {
          abortController.abort();
        }
      });

      await runCarikerjaanAiAgent({
        adminUid: admin.uid,
        adminEmail: admin.email,
        idToken: admin.idToken,
        conversationId: typeof body.conversationId === 'string' ? body.conversationId : undefined,
        prompt,
        history: Array.isArray(body.history) ? body.history : [],
        signal: abortController.signal,
        onEvent: (event) => {
          if (!res.writableEnded) {
            res.write(`${JSON.stringify(event)}\n`);
          }
        },
      });

      if (!res.writableEnded) {
        res.end();
      }
    }
  );

  app.post(
    '/api/admin/ai/confirm',
    createRateLimiter(20, 60_000),
    async (req, res) => {
      try {
        const admin = await authenticateOfficialAdminRequest(req);
        const body = (req.body || {}) as {
          decision?: 'approve' | 'cancel';
          conversationId?: string;
          items?: PendingConfirmationItem[];
        };
        if (body.decision !== 'approve' && body.decision !== 'cancel') {
          res.status(400).json({ error: 'Keputusan konfirmasi harus "approve" atau "cancel".' });
          return;
        }
        if (!Array.isArray(body.items) || body.items.length === 0) {
          res.status(400).json({ error: 'Daftar aksi konfirmasi tidak boleh kosong.' });
          return;
        }
        const out = await executeConfirmedDestructiveActions({
          adminUid: admin.uid,
          adminEmail: admin.email,
          idToken: admin.idToken,
          conversationId: typeof body.conversationId === 'string' ? body.conversationId : undefined,
          decision: body.decision,
          items: body.items.slice(0, 20),
        });
        res.json(out);
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          ok: false,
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
    res.set('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.type('application/xml').send(buildSitemapXml(entries));
  });

  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const resolveAppDir = (folder: string) => {
    const candidates = [
      path.resolve(process.cwd(), folder),
      path.resolve(process.cwd(), '..', folder),
      path.resolve(moduleDir, folder),
      path.resolve(moduleDir, '..', folder),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) return candidate;
    }
    return candidates[0];
  };

  const publicDir = resolveAppDir('public');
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
      const url = req.originalUrl || req.url || '/';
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
    const distDir = resolveAppDir('dist');
    const distSsrDir = resolveAppDir('dist-ssr');
    const ssrEntryFile = path.join(distSsrDir, 'entry-server.js');
    const ssrEntryPath = pathToFileURL(ssrEntryFile).href;
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }));
    }

    const resolveHtmlTemplatePath = () => {
      const candidates = [
        path.join(distDir, 'index.html'),
        path.resolve(process.cwd(), 'dist', 'index.html'),
        path.resolve(process.cwd(), 'index.html'),
        path.resolve(moduleDir, 'dist', 'index.html'),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) return candidate;
      }
      return candidates[0];
    };

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl || req.url || '/';
      try {
        const templatePath = resolveHtmlTemplatePath();
        const template = fs.existsSync(templatePath)
          ? fs.readFileSync(templatePath, 'utf-8')
          : '<!doctype html><html lang="id"><head><meta charset="UTF-8" /><title>CariKerjaan.web.id</title><meta name="description" content="" /><meta name="keywords" content="" /><meta name="robots" content="index, follow" /><link rel="canonical" href="" /><meta property="og:type" content="website" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="" /><meta property="og:image" content="" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><meta name="twitter:image" content="" /><meta name="ssr-head-slot" content="true" /></head><body><div id="root"></div></body></html>';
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

  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', req.method, req.originalUrl || req.url, err);
    if (res.headersSent) return;
    if ((req.originalUrl || req.url || '').startsWith('/api/')) {
      res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
      return;
    }
    res.status(500).type('text/plain').send('Internal Server Error');
  });

  return app;
}

const currentServerFile = path.resolve(fileURLToPath(import.meta.url));
const entryArgFile = process.argv[1] ? path.resolve(process.argv[1]) : '';
const isDirectServerExecution = entryArgFile === currentServerFile;

if (!process.env.VERCEL && isDirectServerExecution) {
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
