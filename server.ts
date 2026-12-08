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
