import { calcularIdade, formatarDataExtenso } from './dates';
import type { PhotoItem } from '../types/album';

/**
 * Generates a high-resolution rose-pink keepsake postcard PNG from any album photo.
 * Works fully offline inside the browser canvas.
 */
export async function downloadPhotoPostcard(photo: PhotoItem, childName = 'Isis Chume'): Promise<void> {
  if (photo.tipo !== 'image') {
    throw new Error('O postal de recordação está disponível apenas para fotografias.');
  }

  const src = photo.localDataUrl || photo.remoteUrl;
  if (!src) {
    throw new Error('Fotografia indisponível.');
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Não foi possível carregar a fotografia para o postal.'));
    el.src = src;
  });

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível neste navegador.');

  // Lush rose-pink background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#fbdce8');
  grad.addColorStop(0.5, '#f6c3d7');
  grad.addColorStop(1, '#efabc6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle inner decorative border
  ctx.strokeStyle = 'rgba(214, 40, 110, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Crisp rosy-white photo mat card
  const matX = 76;
  const matY = 82;
  const matW = width - 152;
  const matH = 920;
  ctx.fillStyle = '#fff5f9';
  ctx.fillRect(matX, matY, matW, matH);

  // Draw cover-cropped photo inside mat
  const pad = 22;
  const frameX = matX + pad;
  const frameY = matY + pad;
  const frameW = matW - pad * 2;
  const frameH = matH - pad * 2;

  const imgRatio = img.width / img.height;
  const frameRatio = frameW / frameH;
  let sx = 0;
  let sy = 0;
  let sWidth = img.width;
  let sHeight = img.height;

  if (imgRatio > frameRatio) {
    sWidth = img.height * frameRatio;
    sx = (img.width - sWidth) / 2;
  } else {
    sHeight = img.width / frameRatio;
    sy = Math.max(0, (img.height - sHeight) * 0.25); // bias slightly toward face
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, frameX, frameY, frameW, frameH);

  // Title & caption text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9e1c57';
  ctx.font = '600 58px Georgia, "Times New Roman", serif';
  ctx.fillText(childName, width / 2, 1085);

  const caption = (photo.legenda || 'Uma memória preciosa').slice(0, 68);
  ctx.fillStyle = '#7d1142';
  ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
  ctx.fillText(caption, width / 2, 1142);

  const idade = calcularIdade(photo.data).texto;
  ctx.fillStyle = '#b02867';
  ctx.font = '500 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    `${formatarDataExtenso(photo.data)}${idade ? ` · ${idade}` : ''}`,
    width / 2,
    1192
  );

  // Footer signature
  ctx.fillStyle = 'rgba(125, 17, 66, 0.65)';
  ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Álbum da Isis Chume · echpro, ei', width / 2, 1272);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 0.95)
  );
  if (!blob) throw new Error('Falha ao gerar a imagem do postal.');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `postal-isis-${photo.data}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
