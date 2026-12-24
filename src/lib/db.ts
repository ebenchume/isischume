import type {
  AdminAuthRecord,
  BirthDetails,
  DiaryEntry,
  FamilyMessage,
  GitHubConfig,
  PhotoItem,
  ReminderSettings,
} from '../types/album';
import { ISIS_BIRTH_ISO } from '../utils/dates';

const DB_NAME = 'isis_eben_chume_album_v1';
const DB_VERSION = 1;

const STORE_PHOTOS = 'photos';
const STORE_MESSAGES = 'messages';
const STORE_DIARY = 'diary';

const LS_BIRTH = 'isis_birth_details_v1';
const LS_REMINDERS = 'isis_reminder_settings_v1';
const LS_ADMIN_AUTH = 'isis_admin_auth_v1';
const LS_ADMIN_SESSION = 'isis_admin_session_v1';
const LS_GITHUB_CFG = 'isisCfg'; // Compatible with the attached album HTML
const LS_HIDDEN_IDS = 'isis_hidden_curated_v1';

export const DEFAULT_BIRTH_DETAILS: BirthDetails = {
  nomeCompleto: 'Isis Chume',
  dataNascimento: ISIS_BIRTH_ISO,
  horaNascimento: '13:20',
  localNascimento: 'Hospital Provincial de Inhambane',
  pesoNascimento: '3000 gr',
  alturaNascimento: '50 cm',
  mensagemBoasVindas:
    'Um caderno de memórias delicado para guardar cada sorriso, descoberta e palavra de carinho do primeiro ano da nossa Isis.',
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  ativo: true,
  diaMes: 25,
  horaPreferida: '10:00',
  mesesDispensados: [],
  ultimaNotificacaoMes: null,
  browserPermission:
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported',
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB não está disponível neste navegador.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_MESSAGES)) {
        db.createObjectStore(STORE_MESSAGES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_DIARY)) {
        db.createObjectStore(STORE_DIARY, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Falha ao abrir a base local.'));
  });
  return dbPromise;
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDb();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putInStore<T>(storeName: string, item: T): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Falha ao guardar registo.'));
  });
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Falha ao remover registo.'));
  });
}

// Photos
export async function loadPhotos(): Promise<PhotoItem[]> {
  const list = await getAllFromStore<PhotoItem>(STORE_PHOTOS);
  return list.sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
}

export async function savePhoto(photo: PhotoItem): Promise<void> {
  await putInStore(STORE_PHOTOS, photo);
}

export async function removePhoto(id: string): Promise<void> {
  await deleteFromStore(STORE_PHOTOS, id);
}

// Family messages
export async function loadMessages(): Promise<FamilyMessage[]> {
  const list = await getAllFromStore<FamilyMessage>(STORE_MESSAGES);
  return list.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
}

export async function saveMessage(msg: FamilyMessage): Promise<void> {
  await putInStore(STORE_MESSAGES, msg);
}

export async function removeMessage(id: string): Promise<void> {
  await deleteFromStore(STORE_MESSAGES, id);
}

// Diary entries
export async function loadDiaryEntries(): Promise<DiaryEntry[]> {
  const list = await getAllFromStore<DiaryEntry>(STORE_DIARY);
  return list.sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
}

export async function saveDiaryEntry(entry: DiaryEntry): Promise<void> {
  await putInStore(STORE_DIARY, entry);
}

export async function removeDiaryEntry(id: string): Promise<void> {
  await deleteFromStore(STORE_DIARY, id);
}

// Lightweight preferences in localStorage
function safeGetJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSetJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota warnings on preferences
  }
}

export function loadBirthDetails(): BirthDetails {
  const saved = safeGetJson<Partial<BirthDetails>>(LS_BIRTH, {});
  const migratedName =
    !saved.nomeCompleto || saved.nomeCompleto === 'Isis Eben Chume'
      ? DEFAULT_BIRTH_DETAILS.nomeCompleto
      : saved.nomeCompleto;
  return {
    ...DEFAULT_BIRTH_DETAILS,
    ...saved,
    nomeCompleto: migratedName,
    horaNascimento: saved.horaNascimento?.trim() || DEFAULT_BIRTH_DETAILS.horaNascimento,
    localNascimento: saved.localNascimento?.trim() || DEFAULT_BIRTH_DETAILS.localNascimento,
    pesoNascimento: saved.pesoNascimento?.trim() || DEFAULT_BIRTH_DETAILS.pesoNascimento,
    alturaNascimento: saved.alturaNascimento?.trim() || DEFAULT_BIRTH_DETAILS.alturaNascimento,
  };
}

export function saveBirthDetails(details: BirthDetails): void {
  safeSetJson(LS_BIRTH, details);
}

export function loadReminderSettings(): ReminderSettings {
  const saved = safeGetJson<Partial<ReminderSettings>>(LS_REMINDERS, {});
  const browserPermission: NotificationPermission | 'unsupported' =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';
  return {
    ...DEFAULT_REMINDER_SETTINGS,
    ...saved,
    mesesDispensados: Array.isArray(saved.mesesDispensados) ? saved.mesesDispensados : [],
    browserPermission,
  };
}

export function saveReminderSettings(settings: ReminderSettings): void {
  safeSetJson(LS_REMINDERS, settings);
}

export function loadAdminAuth(): AdminAuthRecord | null {
  return safeGetJson<AdminAuthRecord | null>(LS_ADMIN_AUTH, null);
}

export function saveAdminAuth(record: AdminAuthRecord): void {
  safeSetJson(LS_ADMIN_AUTH, record);
}

export function loadAdminSession(): boolean {
  try {
    return sessionStorage.getItem(LS_ADMIN_SESSION) === '1' || localStorage.getItem(LS_ADMIN_SESSION) === '1';
  } catch {
    return false;
  }
}

export function saveAdminSession(isAuthenticated: boolean, keepSignedIn = false): void {
  try {
    if (isAuthenticated) {
      sessionStorage.setItem(LS_ADMIN_SESSION, '1');
      if (keepSignedIn) {
        localStorage.setItem(LS_ADMIN_SESSION, '1');
      } else {
        localStorage.removeItem(LS_ADMIN_SESSION);
      }
    } else {
      sessionStorage.removeItem(LS_ADMIN_SESSION);
      localStorage.removeItem(LS_ADMIN_SESSION);
    }
  } catch {
    // Ignore
  }
}

export function loadGitHubConfig(): GitHubConfig {
  const saved = safeGetJson<Partial<GitHubConfig>>(LS_GITHUB_CFG, {});
  return {
    user: saved.user ?? '',
    repo: saved.repo ?? '',
    token: saved.token ?? '',
    branch: saved.branch ?? 'main',
  };
}

export function saveGitHubConfig(cfg: GitHubConfig): void {
  safeSetJson(LS_GITHUB_CFG, cfg);
}

export function loadHiddenIds(): string[] {
  const saved = safeGetJson<unknown>(LS_HIDDEN_IDS, []);
  return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [];
}

export function saveHiddenIds(ids: string[]): void {
  safeSetJson(LS_HIDDEN_IDS, ids);
}

export interface AlbumBackupPayload {
  versao: number;
  exportadoEm: string;
  birthDetails: BirthDetails;
  photos: PhotoItem[];
  messages: FamilyMessage[];
  diaryEntries: DiaryEntry[];
}

export function buildBackupJson(payload: Omit<AlbumBackupPayload, 'versao' | 'exportadoEm'>): string {
  const full: AlbumBackupPayload = {
    versao: 1,
    exportadoEm: new Date().toISOString(),
    ...payload,
  };
  return JSON.stringify(full, null, 2);
}

export async function restoreFromBackup(rawJson: string): Promise<{
  photos: PhotoItem[];
  messages: FamilyMessage[];
  diaryEntries: DiaryEntry[];
  birthDetails: BirthDetails;
}> {
  const parsed = JSON.parse(rawJson) as Partial<AlbumBackupPayload>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Ficheiro de cópia de segurança inválido.');
  }
  const photos = Array.isArray(parsed.photos) ? parsed.photos : [];
  const messages = Array.isArray(parsed.messages) ? parsed.messages : [];
  const diaryEntries = Array.isArray(parsed.diaryEntries) ? parsed.diaryEntries : [];
  const birthDetails: BirthDetails = {
    ...DEFAULT_BIRTH_DETAILS,
    ...(parsed.birthDetails ?? {}),
  };

  for (const p of photos) {
    if (p && typeof p.id === 'string') await savePhoto(p);
  }
  for (const m of messages) {
    if (m && typeof m.id === 'string') await saveMessage(m);
  }
  for (const d of diaryEntries) {
    if (d && typeof d.id === 'string') await saveDiaryEntry(d);
  }
  saveBirthDetails(birthDetails);

  return {
    photos: await loadPhotos(),
    messages: await loadMessages(),
    diaryEntries: await loadDiaryEntries(),
    birthDetails,
  };
}
