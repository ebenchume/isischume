import type { MediaKind } from '../types/album';

export interface PreparedMedia {
  dataUrl: string;
  ext: string;
  tipo: MediaKind;
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler o ficheiro.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Prepares an uploaded photo or MP4 video (resizes images to max 1600px JPEG 0.82).
 * Ported cleanly from the attached Isis album file.
 */
export async function prepararFicheiroMedia(file: File): Promise<PreparedMedia> {
  if (file.type === 'image/gif') {
    const dataUrl = await readAsDataUrl(file);
    return { dataUrl, ext: 'gif', tipo: 'image' };
  }

  if (file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4')) {
    if (file.size > 25_000_000) {
      throw new Error('O vídeo ultrapassa o limite de 25 MB.');
    }
    const dataUrl = await readAsDataUrl(file);
    return { dataUrl, ext: 'mp4', tipo: 'video' };
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('Formato não suportado. Escolha fotografias (JPG, PNG, WebP, GIF) ou vídeos MP4.');
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      const fallback = await readAsDataUrl(file);
      return { dataUrl: fallback, ext: 'jpg', tipo: 'image' };
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.82),
      ext: 'jpg',
      tipo: 'image',
    };
  } catch {
    const fallback = await readAsDataUrl(file);
    return { dataUrl: fallback, ext: 'jpg', tipo: 'image' };
  }
}

export function generateSaltHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
