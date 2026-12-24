import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

interface VisitStore {
  total: number;
  byDate: Record<string, number>;
  lastVisitAt: string | null;
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const VISITS_FILE = path.join(DATA_DIR, 'visits.json');

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function readVisits(): VisitStore {
  try {
    if (!fs.existsSync(VISITS_FILE)) {
      return { total: 0, byDate: {}, lastVisitAt: null };
    }
    const raw = fs.readFileSync(VISITS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<VisitStore>;
    return {
      total: typeof parsed.total === 'number' && Number.isFinite(parsed.total) ? Math.max(0, Math.floor(parsed.total)) : 0,
      byDate: parsed.byDate && typeof parsed.byDate === 'object' ? parsed.byDate : {},
      lastVisitAt: typeof parsed.lastVisitAt === 'string' ? parsed.lastVisitAt : null,
    };
  } catch {
    return { total: 0, byDate: {}, lastVisitAt: null };
  }
}

function writeVisits(store: VisitStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${VISITS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpFile, VISITS_FILE);
}

function toResponsePayload(store: VisitStore) {
  const todayKey = getTodayKey();
  return {
    total: store.total,
    today: store.byDate[todayKey] ?? 0,
    lastVisitAt: store.lastVisitAt,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/visits', (_req: Request, res: Response) => {
    const store = readVisits();
    res.json(toResponsePayload(store));
  });

  app.post('/api/visits', (_req: Request, res: Response) => {
    const store = readVisits();
    const todayKey = getTodayKey();
    store.total += 1;
    store.byDate[todayKey] = (store.byDate[todayKey] ?? 0) + 1;
    store.lastVisitAt = new Date().toISOString();
    writeVisits(store);
    res.json(toResponsePayload(store));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
