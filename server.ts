import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import {
  getAdminFirestore,
  isDecodedTokenOfficialAdmin,
  trySetAdminClaims,
  verifyFirebaseIdToken,
} from './src/server/firebaseAdmin.ts';
import {
  generateDynamicSitemapEntries,
  resolveSsrRouteContext,
} from './src/server/publicData.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSsrMetadataIntoHtml,
} from './src/server/seo.ts';
import { fetchExternalProductMetadata } from './src/server/carishopMetadata.ts';
import { registerPriorityRoutes } from './src/server/priority.ts';
import { registerEmployerBillingRoutes } from './src/server/employerBilling.ts';
import { registerCariAiRoutes } from './src/server/cariai.ts';
import { registerCariCvRoutes } from './src/server/caricv.ts';
import { registerDualDbRoutes } from './src/server/dualDbRoutes.ts';
import { enqueueSyncUpsert } from './src/server/dualDbSync.ts';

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
  if (!isDecodedTokenOfficialAdmin(decoded)) {
    throw new AdminHttpAuthError(
      403,
      'Akses ditolak. Hanya akun administrator resmi terverifikasi yang diizinkan.'
    );
  }
  return {
    uid: decoded.uid,
    email: String(decoded.email || '').trim().toLowerCase(),
    idToken,
  };
}

export async function createServerApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  app.use((req, res, next) => {
    if (!isProd) {
      next();
      return;
    }
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const hostWithoutPort = rawHost.split(':')[0];
    const proto = String(req.headers['x-forwarded-proto'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();

    if (
      hostWithoutPort === 'www.carikerjaan.web.id' ||
      (hostWithoutPort === 'carikerjaan.web.id' && proto === 'http')
    ) {
      res.redirect(301, `https://carikerjaan.web.id${req.originalUrl || '/'}`);
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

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
    '/api/admin/cv-preview',
    createRateLimiter(40, 60_000),
    async (req, res) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
      if (!rawUrl || rawUrl.length > 1500) {
        res.status(400).json({ error: 'URL dokumen CV tidak valid.' });
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        res.status(400).json({ error: 'Format URL dokumen CV tidak valid.' });
        return;
      }

      if (
        parsed.protocol !== 'https:' ||
        parsed.hostname !== 'res.cloudinary.com' ||
        Boolean(parsed.username) ||
        Boolean(parsed.password)
      ) {
        res.status(400).json({ error: 'Sumber dokumen CV tidak diizinkan untuk pratinjau.' });
        return;
      }

      try {
        const upstream = await fetch(parsed.toString(), {
          signal: AbortSignal.timeout(15_000),
          redirect: 'error',
        });
        if (!upstream.ok) {
          res.status(502).json({
            error: `Gagal mengambil dokumen CV (status ${upstream.status}).`,
          });
          return;
        }

        const contentLengthHeader = Number(upstream.headers.get('content-length') || 0);
        if (contentLengthHeader > 15 * 1024 * 1024) {
          res.status(413).json({ error: 'Ukuran dokumen CV melebihi batas pratinjau 15 MB.' });
          return;
        }

        const arrayBuffer = await upstream.arrayBuffer();
        if (arrayBuffer.byteLength > 15 * 1024 * 1024) {
          res.status(413).json({ error: 'Ukuran dokumen CV melebihi batas pratinjau 15 MB.' });
          return;
        }

        const upstreamType = (upstream.headers.get('content-type') || '').toLowerCase();
        const isImage =
          upstreamType.startsWith('image/jpeg') ||
          upstreamType.startsWith('image/png') ||
          upstreamType.startsWith('image/webp');
        const contentType = isImage ? upstreamType.split(';')[0] : 'application/pdf';

        res.setHeader('Content-Type', contentType);
        res.setHeader(
          'Content-Disposition',
          isImage ? 'inline' : 'inline; filename="cv-pelamar.pdf"'
        );
        res.setHeader('Cache-Control', 'private, max-age=300');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.send(Buffer.from(arrayBuffer));
      } catch (err) {
        res.status(502).json({
          error:
            err instanceof Error
              ? err.message
              : 'Gagal memuat dokumen CV dari penyimpanan.',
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
        enqueueSyncUpsert('jobs', jobId);
      } catch {
        res.json({ ok: false });
        return;
      }
      res.json({ ok: true });
    }
  );

  app.post(
    '/api/carishop/fetch-metadata',
    createRateLimiter(20, 60_000),
    async (req, res) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        const status = err instanceof AdminHttpAuthError ? err.status : 401;
        res.status(status).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!rawUrl || rawUrl.length > 1000) {
        res.status(400).json({
          ok: false,
          error: 'Masukkan tautan produk TikTok Shop yang valid.',
        });
        return;
      }

      try {
        const metadata = await fetchExternalProductMetadata(rawUrl);
        res.json(metadata);
      } catch (err) {
        res.status(400).json({
          ok: false,
          resolvedUrl: rawUrl,
          error:
            err instanceof Error
              ? err.message
              : 'Gagal mengambil metadata produk dari tautan tersebut.',
        });
      }
    }
  );

  app.post(
    '/api/carishop/products/:productId/click',
    createRateLimiter(45, 60_000),
    async (req, res) => {
      const { productId } = req.params;
      if (!productId || !/^[a-zA-Z0-9_-]{1,128}$/.test(productId)) {
        res.status(400).json({ ok: false });
        return;
      }
      try {
        const db = getAdminFirestore();
        const ref = db.collection('carishop_products').doc(productId);
        const snap = await ref.get();
        if (!snap.exists || snap.data()?.isPublished !== true) {
          res.json({ ok: false });
          return;
        }
        await ref.update({
          clickCount: FieldValue.increment(1),
        });
        enqueueSyncUpsert('carishop_products', productId);
      } catch {
        res.json({ ok: false });
        return;
      }
      res.json({ ok: true });
    }
  );

  registerPriorityRoutes(app, createRateLimiter, authenticateOfficialAdminRequest);
  registerEmployerBillingRoutes(app, createRateLimiter);
  registerCariAiRoutes(app, createRateLimiter, authenticateOfficialAdminRequest);
  registerCariCvRoutes(app, createRateLimiter);
  registerDualDbRoutes(app, createRateLimiter, authenticateOfficialAdminRequest);

  app.get('/ads.txt', (_req, res) => {
    res.type('text/plain').send('google.com, pub-8960792304511896, DIRECT, f08c47fec0942fa0\n');
  });

  app.get('/robots.txt', (_req, res) => {
    res.set('Cache-Control', 'public, max-age=0, s-maxage=0, must-revalidate');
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
        const { seo, ssrData, httpStatus } = await resolveSsrRouteContext(url);
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const mod = await vite.ssrLoadModule('/src/entry-server.tsx');
        const appHtml = mod.render(url, ssrData);
        const finalHtml = injectSsrMetadataIntoHtml(template, appHtml, seo, ssrData);
        res
          .status(httpStatus)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'X-Robots-Tag':
              seo.noindex || httpStatus === 404 ? 'noindex, nofollow' : 'index, follow',
          })
          .end(finalHtml);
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
        const { seo, ssrData, httpStatus } = await resolveSsrRouteContext(url);
        const templatePath = resolveHtmlTemplatePath();
        const template = fs.existsSync(templatePath)
          ? fs.readFileSync(templatePath, 'utf-8')
          : '<!doctype html><html lang="id"><head><meta charset="UTF-8" /><title>CariKerjaan.web.id</title><meta name="description" content="" /><meta name="keywords" content="" /><meta name="robots" content="index, follow" /><link rel="canonical" href="" /><meta property="og:type" content="website" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="" /><meta property="og:image" content="" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><meta name="twitter:image" content="" /><meta name="ssr-head-slot" content="true" /></head><body><div id="root"></div></body></html>';
        let appHtml = '';
        if (fs.existsSync(ssrEntryFile)) {
          try {
            const mod = (await import(ssrEntryPath)) as {
              render: (u: string, data?: Record<string, unknown> | null) => string;
            };
            appHtml = mod.render(url, ssrData);
          } catch (ssrErr) {
            console.error('SSR fallback to client rendering:', ssrErr);
          }
        }
        const finalHtml = injectSsrMetadataIntoHtml(template, appHtml, seo, ssrData);
        res
          .status(httpStatus)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'X-Robots-Tag':
              seo.noindex || httpStatus === 404 ? 'noindex, nofollow' : 'index, follow',
          })
          .end(finalHtml);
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
