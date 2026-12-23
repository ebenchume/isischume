import type { GitHubConfig, PhotoItem } from '../types/album';
import { monthIndexFromDate } from '../utils/dates';
import { createId } from '../utils/media';

interface GitHubContentResponse {
  sha?: string;
  content?: string;
  download_url?: string | null;
}

interface RemoteFotoEntry {
  ficheiro: string;
  data: string;
  legenda?: string;
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(base64: string): string {
  const binary = atob(base64.replace(/\n/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function ghRequest(
  cfg: GitHubConfig,
  path: string,
  body?: Record<string, unknown>
): Promise<GitHubContentResponse | null> {
  if (!cfg.user || !cfg.repo || !cfg.token) {
    throw new Error('Preencha o utilizador, repositório e token do GitHub.');
  }
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.user)}/${encodeURIComponent(cfg.repo)}/contents/${path}`;
  const res = await fetch(url, {
    method: body ? 'PUT' : 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404 && !body) return null;
  if (!res.ok) {
    throw new Error(`O GitHub respondeu com o código ${res.status}.`);
  }
  return (await res.json()) as GitHubContentResponse;
}

export async function pushPhotoToGitHub(
  cfg: GitHubConfig,
  photo: PhotoItem,
  dataUrl: string
): Promise<string | null> {
  const base64Content = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  const uploadRes = await ghRequest(cfg, photo.ficheiro, {
    message: `Nova memória da Isis (${photo.data})`,
    content: base64Content,
  });

  const existingManifest = await ghRequest(cfg, 'fotos.json');
  const currentList: RemoteFotoEntry[] = existingManifest?.content
    ? (JSON.parse(decodeUtf8Base64(existingManifest.content)) as RemoteFotoEntry[])
    : [];

  const updatedList: RemoteFotoEntry[] = [
    ...currentList,
    {
      ficheiro: photo.ficheiro,
      data: photo.data,
      legenda: photo.legenda,
    },
  ];

  await ghRequest(cfg, 'fotos.json', {
    message: 'Atualizar álbum da Isis',
    sha: existingManifest?.sha,
    content: encodeUtf8Base64(JSON.stringify(updatedList, null, 2)),
  });

  return uploadRes?.download_url ?? null;
}

export async function pullPhotosFromGitHub(cfg: GitHubConfig): Promise<PhotoItem[]> {
  const manifest = await ghRequest(cfg, 'fotos.json');
  if (!manifest?.content) return [];
  const entries = JSON.parse(decodeUtf8Base64(manifest.content)) as RemoteFotoEntry[];
  const branch = cfg.branch?.trim() || 'main';
  return entries
    .filter((entry) => entry && typeof entry.ficheiro === 'string' && typeof entry.data === 'string')
    .map((entry) => {
      const isVideo = entry.ficheiro.toLowerCase().endsWith('.mp4');
      const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(cfg.user)}/${encodeURIComponent(cfg.repo)}/${encodeURIComponent(branch)}/${entry.ficheiro}`;
      return {
        id: createId('gh'),
        ficheiro: entry.ficheiro,
        data: entry.data,
        mes: monthIndexFromDate(entry.data),
        legenda: entry.legenda ?? '',
        tipo: isVideo ? 'video' : 'image',
        remoteUrl: rawUrl,
        criadoEm: Date.now(),
      };
    });
}
