import type { Request, Response } from 'express';
import { createServerApp } from '../server.ts';

let appPromise: ReturnType<typeof createServerApp> | null = null;

export default async function handler(req: Request, res: Response) {
  if (!appPromise) {
    appPromise = createServerApp().catch((err) => {
      appPromise = null;
      throw err;
    });
  }
  const app = await appPromise;
  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    res.once('finish', done);
    res.once('close', done);
    app(req, res, (err?: unknown) => {
      if (err && !settled) {
        settled = true;
        reject(err);
      } else {
        done();
      }
    });
  });
}
