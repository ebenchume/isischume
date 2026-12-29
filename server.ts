import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

interface VisitStore {
  total: number;
  byDate: Record<string, number>;
  lastVisitAt: string | null;
}

interface StoredCapsule {
  id: string;
  autor: string;
  parentesco: string;
  titulo: string;
  mensagem: string;
  abrirEmIso: string;
  criadoEm: number;
}

interface StoredPhotoEngagement {
  likes: number;
  comments: Array<{ id: string; autor: string; texto: string; criadoEm: number }>;
}

interface StoredAlbumState {
  messages: Array<Record<string, unknown> & { id: string }>;
  diaryEntries: Array<Record<string, unknown> & { id: string }>;
  growth: Array<Record<string, unknown> & { id: string }>;
  milestones: Array<Record<string, unknown> & { id: string }>;
  capsules: StoredCapsule[];
  engagements: Record<string, StoredPhotoEngagement>;
  favoriteIds: string[];
  vaccines: Array<Record<string, unknown> & { id: string }>;
  customPhotos: Array<Record<string, unknown> & { id: string }>;
  lock: {
    ativo: boolean;
    dica?: string;
    salt?: string;
    hash?: string;
  };
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const VISITS_FILE = path.join(DATA_DIR, 'visits.json');
const ALBUM_FILE = path.join(DATA_DIR, 'album-state.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function atomicWriteJson(filePath: string, data: unknown): void {
  ensureDataDir();
  const tmpFile = `${filePath}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, filePath);
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function hashCode(code: string, salt: string): string {
  return crypto.scryptSync(code, salt, 32).toString('hex');
}

function readVisits(): VisitStore {
  try {
    if (!fs.existsSync(VISITS_FILE)) {
      return { total: 0, byDate: {}, lastVisitAt: null };
    }
    const raw = fs.readFileSync(VISITS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<VisitStore>;
    return {
      total:
        typeof parsed.total === 'number' && Number.isFinite(parsed.total)
          ? Math.max(0, Math.floor(parsed.total))
          : 0,
      byDate: parsed.byDate && typeof parsed.byDate === 'object' ? parsed.byDate : {},
      lastVisitAt: typeof parsed.lastVisitAt === 'string' ? parsed.lastVisitAt : null,
    };
  } catch {
    return { total: 0, byDate: {}, lastVisitAt: null };
  }
}

function defaultAlbumState(): StoredAlbumState {
  return {
    messages: [],
    diaryEntries: [],
    growth: [],
    milestones: [],
    capsules: [],
    engagements: {},
    favoriteIds: [],
    vaccines: [],
    customPhotos: [],
    lock: { ativo: false },
  };
}

function readAlbumState(): StoredAlbumState {
  try {
    if (!fs.existsSync(ALBUM_FILE)) {
      return defaultAlbumState();
    }
    const raw = fs.readFileSync(ALBUM_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoredAlbumState>;
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      diaryEntries: Array.isArray(parsed.diaryEntries) ? parsed.diaryEntries : [],
      growth: Array.isArray(parsed.growth) ? parsed.growth : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      capsules: Array.isArray(parsed.capsules) ? parsed.capsules : [],
      engagements: parsed.engagements && typeof parsed.engagements === 'object' ? parsed.engagements : {},
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
      vaccines: Array.isArray(parsed.vaccines) ? parsed.vaccines : [],
      customPhotos: Array.isArray(parsed.customPhotos) ? parsed.customPhotos : [],
      lock: parsed.lock && typeof parsed.lock === 'object' ? parsed.lock : { ativo: false },
    };
  } catch {
    return defaultAlbumState();
  }
}

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((entry) => entry.id === item.id);
  if (idx >= 0) {
    const next = [...list];
    next[idx] = item;
    return next;
  }
  return [item, ...list];
}

function toPublicAlbumPayload(state: StoredAlbumState) {
  const today = getTodayKey();
  const safeCapsules = state.capsules.map((c) => {
    const bloqueada = Boolean(c.abrirEmIso && c.abrirEmIso > today);
    return {
      id: c.id,
      autor: c.autor,
      parentesco: c.parentesco,
      titulo: c.titulo,
      mensagem: bloqueada ? '' : c.mensagem,
      abrirEmIso: c.abrirEmIso,
      bloqueada,
      criadoEm: c.criadoEm,
    };
  });

  return {
    messages: state.messages,
    diaryEntries: state.diaryEntries,
    growth: state.growth,
    milestones: state.milestones,
    capsules: safeCapsules,
    engagements: state.engagements,
    favoriteIds: state.favoriteIds,
    vaccines: state.vaccines,
    customPhotos: state.customPhotos,
    lock: {
      ativo: Boolean(state.lock?.ativo && state.lock?.hash),
      dica: state.lock?.dica ?? '',
    },
  };
}

function toVisitResponse(store: VisitStore) {
  const todayKey = getTodayKey();
  return {
    total: store.total,
    today: store.byDate[todayKey] ?? 0,
    lastVisitAt: store.lastVisitAt,
  };
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Visit counter endpoints
  app.get('/api/visits', (_req: Request, res: Response) => {
    res.json(toVisitResponse(readVisits()));
  });

  app.post('/api/visits', (_req: Request, res: Response) => {
    const store = readVisits();
    const todayKey = getTodayKey();
    store.total += 1;
    store.byDate[todayKey] = (store.byDate[todayKey] ?? 0) + 1;
    store.lastVisitAt = new Date().toISOString();
    atomicWriteJson(VISITS_FILE, store);
    res.json(toVisitResponse(store));
  });

  // Shared album sync endpoints
  app.get('/api/album', (_req: Request, res: Response) => {
    res.json(toPublicAlbumPayload(readAlbumState()));
  });

  // Messages
  app.post('/api/album/messages', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80);
    const autor = cleanStr(body.autor, 80);
    const mensagem = cleanStr(body.mensagem, 1200);
    if (!id || !autor || !mensagem) {
      res.status(400).json({ error: 'Dados da mensagem incompletos.' });
      return;
    }
    const item = {
      id,
      autor,
      parentesco: cleanStr(body.parentesco, 60) || 'Família',
      mensagem,
      mesDedicado: typeof body.mesDedicado === 'number' ? body.mesDedicado : null,
      criadoEm: cleanStr(body.criadoEm, 40) || new Date().toISOString(),
    };
    const state = readAlbumState();
    state.messages = upsertById(state.messages, item);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ item });
  });

  app.delete('/api/album/messages/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.messages = state.messages.filter((m) => m.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Diary entries
  app.post('/api/album/diary', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80);
    const titulo = cleanStr(body.titulo, 140);
    const conteudo = cleanStr(body.conteudo, 4000);
    if (!id || !titulo || !conteudo) {
      res.status(400).json({ error: 'Dados da nota do diário incompletos.' });
      return;
    }
    const item = {
      id,
      titulo,
      data: cleanStr(body.data, 20) || getTodayKey(),
      categoria: cleanStr(body.categoria, 50) || 'Nota dos pais',
      conteudo,
      pesoKg: cleanStr(body.pesoKg, 30),
      alturaCm: cleanStr(body.alturaCm, 30),
      criadoEm: typeof body.criadoEm === 'number' ? body.criadoEm : Date.now(),
    };
    const state = readAlbumState();
    state.diaryEntries = upsertById(state.diaryEntries, item);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ item });
  });

  app.delete('/api/album/diary/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.diaryEntries = state.diaryEntries.filter((d) => d.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Custom photos (metadata & image URL/data URL for small compressed photos)
  app.post('/api/album/photos', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80);
    const data = cleanStr(body.data, 20);
    if (!id || !data) {
      res.status(400).json({ error: 'Dados da fotografia inválidos.' });
      return;
    }
    const state = readAlbumState();
    const safeItem: Record<string, unknown> & { id: string } = {
      id,
      ficheiro: cleanStr(body.ficheiro, 220),
      data,
      mes: typeof body.mes === 'number' ? body.mes : 0,
      legenda: cleanStr(body.legenda, 220),
      tipo: body.tipo === 'video' ? 'video' : 'image',
      remoteUrl: typeof body.remoteUrl === 'string' ? body.remoteUrl.slice(0, 600) : undefined,
      posterUrl: typeof body.posterUrl === 'string' ? body.posterUrl.slice(0, 600) : undefined,
      localDataUrl:
        typeof body.localDataUrl === 'string' && body.localDataUrl.length < 3_500_000
          ? body.localDataUrl
          : undefined,
      criadoEm: typeof body.criadoEm === 'number' ? body.criadoEm : Date.now(),
      origem: 'utilizador',
    };
    state.customPhotos = upsertById(state.customPhotos, safeItem);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ item: safeItem });
  });

  app.delete('/api/album/photos/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.customPhotos = state.customPhotos.filter((p) => p.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Photo favorites
  app.post('/api/album/favorites/:photoId', (req: Request, res: Response) => {
    const photoId = cleanStr(req.params.photoId, 100);
    if (!photoId) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    const state = readAlbumState();
    const exists = state.favoriteIds.includes(photoId);
    state.favoriteIds = exists
      ? state.favoriteIds.filter((id) => id !== photoId)
      : [...state.favoriteIds, photoId];
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ favoriteIds: state.favoriteIds, favorited: !exists });
  });

  // Photo likes & comments
  app.post('/api/album/photos/:photoId/like', (req: Request, res: Response) => {
    const photoId = cleanStr(req.params.photoId, 100);
    if (!photoId) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    const state = readAlbumState();
    const current = state.engagements[photoId] ?? { likes: 0, comments: [] };
    current.likes += 1;
    state.engagements[photoId] = current;
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ engagement: current });
  });

  app.post('/api/album/photos/:photoId/comments', (req: Request, res: Response) => {
    const photoId = cleanStr(req.params.photoId, 100);
    const body = req.body as Record<string, unknown>;
    const autor = cleanStr(body.autor, 60) || 'Família';
    const texto = cleanStr(body.texto, 320);
    if (!photoId || !texto) {
      res.status(400).json({ error: 'Escreva um comentário curto.' });
      return;
    }
    const state = readAlbumState();
    const current = state.engagements[photoId] ?? { likes: 0, comments: [] };
    current.comments = [
      ...current.comments.slice(-49),
      {
        id: cleanStr(body.id, 80) || `cmt-${Date.now()}`,
        autor,
        texto,
        criadoEm: Date.now(),
      },
    ];
    state.engagements[photoId] = current;
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ engagement: current });
  });

  // Growth records
  app.post('/api/album/growth', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80);
    const pesoGr = Number(body.pesoGr);
    const hasAltura =
      body.alturaCm !== null && body.alturaCm !== undefined && body.alturaCm !== '';
    const alturaCm = hasAltura ? Number(body.alturaCm) : null;
    if (!id || !Number.isFinite(pesoGr) || pesoGr <= 0) {
      res.status(400).json({ error: 'Informe um peso (gr) válido.' });
      return;
    }
    if (alturaCm !== null && (!Number.isFinite(alturaCm) || alturaCm <= 0)) {
      res.status(400).json({ error: 'Informe um comprimento (cm) válido.' });
      return;
    }
    const item = {
      id,
      data: cleanStr(body.data, 20) || getTodayKey(),
      mes: typeof body.mes === 'number' ? body.mes : 0,
      pesoGr: Math.round(pesoGr),
      alturaCm: alturaCm !== null ? Math.round(alturaCm * 10) / 10 : null,
      perimetroCm:
        body.perimetroCm !== null && body.perimetroCm !== undefined && body.perimetroCm !== ''
          ? Math.round(Number(body.perimetroCm) * 10) / 10
          : null,
      nota: cleanStr(body.nota, 200),
    };
    const state = readAlbumState();
    state.growth = upsertById(state.growth, item);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ item });
  });

  app.delete('/api/album/growth/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.growth = state.growth.filter((g) => g.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Milestones
  app.post('/api/album/milestones', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80);
    const titulo = cleanStr(body.titulo, 120);
    if (!id || !titulo) {
      res.status(400).json({ error: 'Título do marco obrigatório.' });
      return;
    }
    const item = {
      id,
      titulo,
      descricao: cleanStr(body.descricao, 240),
      data: cleanStr(body.data, 20) || undefined,
      fotoId: cleanStr(body.fotoId, 100) || undefined,
      concluido: Boolean(body.concluido),
    };
    const state = readAlbumState();
    state.milestones = upsertById(state.milestones, item);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ item });
  });

  app.delete('/api/album/milestones/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.milestones = state.milestones.filter((m) => m.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Time capsules (server-sealed until abrirEmIso)
  app.post('/api/album/capsules', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80) || `cap-${Date.now()}`;
    const autor = cleanStr(body.autor, 80);
    const titulo = cleanStr(body.titulo, 120);
    const mensagem = cleanStr(body.mensagem, 3000);
    const abrirEmIso = cleanStr(body.abrirEmIso, 12);
    if (!autor || !titulo || !mensagem || !/^\d{4}-\d{2}-\d{2}$/.test(abrirEmIso)) {
      res.status(400).json({ error: 'Preencha todos os campos da cápsula.' });
      return;
    }
    const item: StoredCapsule = {
      id,
      autor,
      parentesco: cleanStr(body.parentesco, 60) || 'Família',
      titulo,
      mensagem,
      abrirEmIso,
      criadoEm: Date.now(),
    };
    const state = readAlbumState();
    state.capsules = upsertById(state.capsules, item);
    atomicWriteJson(ALBUM_FILE, state);
    const locked = item.abrirEmIso > getTodayKey();
    res.json({ item: { ...item, mensagem: locked ? '' : item.mensagem, bloqueada: locked } });
  });

  app.delete('/api/album/capsules/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.capsules = state.capsules.filter((c) => c.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Vaccines (admin-only UI)
  app.post('/api/album/vaccines', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const id = cleanStr(body.id, 80);
    const nome = cleanStr(body.nome, 140);
    if (!id || !nome) {
      res.status(400).json({ error: 'Nome da vacina obrigatório.' });
      return;
    }
    const item = {
      id,
      nome,
      idadeAlvo: cleanStr(body.idadeAlvo, 60),
      dataPrevista: cleanStr(body.dataPrevista, 20) || undefined,
      dataTomada: cleanStr(body.dataTomada, 20) || undefined,
      tomada: Boolean(body.tomada),
      nota: cleanStr(body.nota, 200),
    };
    const state = readAlbumState();
    state.vaccines = upsertById(state.vaccines, item);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ item });
  });

  app.delete('/api/album/vaccines/:id', (req: Request, res: Response) => {
    const state = readAlbumState();
    state.vaccines = state.vaccines.filter((v) => v.id !== req.params.id);
    atomicWriteJson(ALBUM_FILE, state);
    res.json({ ok: true });
  });

  // Family privacy lock
  app.post('/api/album/lock', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const ativo = Boolean(body.ativo);
    const codigo = cleanStr(body.codigo, 40);
    const dica = cleanStr(body.dica, 100);
    const state = readAlbumState();

    if (!ativo) {
      state.lock = { ativo: false };
    } else {
      if (codigo.length < 4) {
        res.status(400).json({ error: 'O código da família deve ter pelo menos 4 caracteres.' });
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      state.lock = {
        ativo: true,
        dica,
        salt,
        hash: hashCode(codigo, salt),
      };
    }

    atomicWriteJson(ALBUM_FILE, state);
    res.json({ lock: { ativo: state.lock.ativo, dica: state.lock.dica ?? '' } });
  });

  app.post('/api/album/unlock', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const codigo = cleanStr(body.codigo, 40);
    const state = readAlbumState();
    if (!state.lock?.ativo || !state.lock?.salt || !state.lock?.hash) {
      res.json({ ok: true });
      return;
    }
    const attempt = hashCode(codigo, state.lock.salt);
    const ok =
      attempt.length === state.lock.hash.length &&
      crypto.timingSafeEqual(Buffer.from(attempt, 'hex'), Buffer.from(state.lock.hash, 'hex'));
    if (!ok) {
      res.status(401).json({ ok: false, error: 'Código incorreto. Tente novamente.' });
      return;
    }
    res.json({ ok: true });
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
