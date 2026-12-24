import type {
  CloudAlbumPayload,
  DiaryEntry,
  FamilyLockState,
  FamilyMessage,
  GrowthRecord,
  MilestoneItem,
  PhotoEngagement,
  PhotoItem,
  TimeCapsuleLetter,
  VaccineItem,
} from '../types/album';

async function safeJsonFetch<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchCloudAlbum(): Promise<CloudAlbumPayload | null> {
  return safeJsonFetch<CloudAlbumPayload>('/api/album');
}

export async function syncCloudMessage(item: FamilyMessage): Promise<void> {
  await safeJsonFetch('/api/album/messages', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudMessage(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function syncCloudDiary(item: DiaryEntry): Promise<void> {
  await safeJsonFetch('/api/album/diary', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudDiary(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/diary/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function syncCloudPhoto(item: PhotoItem): Promise<void> {
  await safeJsonFetch('/api/album/photos', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudPhoto(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/photos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function toggleCloudFavorite(photoId: string): Promise<{ favoriteIds: string[]; favorited: boolean } | null> {
  return safeJsonFetch(`/api/album/favorites/${encodeURIComponent(photoId)}`, { method: 'POST' });
}

export async function likeCloudPhoto(photoId: string): Promise<{ engagement: PhotoEngagement } | null> {
  return safeJsonFetch(`/api/album/photos/${encodeURIComponent(photoId)}/like`, { method: 'POST' });
}

export async function commentCloudPhoto(
  photoId: string,
  payload: { id: string; autor: string; texto: string }
): Promise<{ engagement: PhotoEngagement } | null> {
  return safeJsonFetch(`/api/album/photos/${encodeURIComponent(photoId)}/comments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function syncCloudGrowth(item: GrowthRecord): Promise<void> {
  await safeJsonFetch('/api/album/growth', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudGrowth(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/growth/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function syncCloudMilestone(item: MilestoneItem): Promise<void> {
  await safeJsonFetch('/api/album/milestones', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudMilestone(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/milestones/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function syncCloudCapsule(
  item: Omit<TimeCapsuleLetter, 'bloqueada'>
): Promise<{ item: TimeCapsuleLetter } | null> {
  return safeJsonFetch('/api/album/capsules', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudCapsule(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/capsules/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function syncCloudVaccine(item: VaccineItem): Promise<void> {
  await safeJsonFetch('/api/album/vaccines', { method: 'POST', body: JSON.stringify(item) });
}

export async function deleteCloudVaccine(id: string): Promise<void> {
  await safeJsonFetch(`/api/album/vaccines/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function updateCloudLock(payload: {
  ativo: boolean;
  codigo?: string;
  dica?: string;
}): Promise<{ lock?: FamilyLockState; error?: string }> {
  try {
    const res = await fetch('/api/album/lock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { lock?: FamilyLockState; error?: string };
    return data;
  } catch {
    return { error: 'Sem ligação ao servidor para atualizar o código.' };
  }
}

export async function verifyCloudUnlock(codigo: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/album/unlock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    return { ok: Boolean(data.ok), error: data.error };
  } catch {
    return { ok: false, error: 'Não foi possível validar o código agora.' };
  }
}
