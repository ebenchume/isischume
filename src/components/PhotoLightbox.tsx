import { ChevronLeft, ChevronRight, Edit3, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PhotoItem } from '../types/album';
import { calcularIdade, formatarDataExtenso, getMonthLabel } from '../utils/dates';

interface PhotoLightboxProps {
  photos: PhotoItem[];
  activeId: string;
  isAdmin: boolean;
  onClose: () => void;
  onSelectId: (id: string) => void;
  onUpdateCaption: (id: string, legenda: string) => Promise<void>;
  onDeletePhoto: (id: string) => Promise<void>;
}

export function PhotoLightbox({
  photos,
  activeId,
  isAdmin,
  onClose,
  onSelectId,
  onUpdateCaption,
  onDeletePhoto,
}: PhotoLightboxProps) {
  const index = photos.findIndex((p) => p.id === activeId);
  const photo = index >= 0 ? photos[index] : null;
  const [editing, setEditing] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setEditing(false);
    setConfirmDelete(false);
    setCaptionDraft(photo?.legenda ?? '');
  }, [activeId, photo?.legenda]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (editing) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && photos.length > 1) {
        onSelectId(photos[(index + 1) % photos.length].id);
      }
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        onSelectId(photos[(index - 1 + photos.length) % photos.length].id);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, index, onClose, onSelectId, photos]);

  if (!photo) return null;

  const src = photo.localDataUrl || photo.remoteUrl || '';
  const idade = calcularIdade(photo.data);

  async function handleSave() {
    if (!photo) return;
    await onUpdateCaption(photo.id, captionDraft.trim());
    setEditing(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualização da fotografia"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1116]/92 p-3 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[var(--color-paper)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-line)] px-4 py-3 md:px-5">
          <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
            {getMonthLabel(photo.mes)} · {formatarDataExtenso(photo.data)}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-soft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Media */}
        <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden bg-[#160d11]">
          {photo.tipo === 'video' ? (
            <video src={src} poster={photo.posterUrl} controls playsInline className="max-h-[62dvh] max-w-full" />
          ) : (
            <img
              src={src}
              alt={photo.legenda || 'Fotografia de Isis Eben Chume'}
              referrerPolicy="no-referrer"
              className="max-h-[62dvh] max-w-full object-contain"
            />
          )}

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onSelectId(photos[(index - 1 + photos.length) % photos.length].id)}
                aria-label="Anterior"
                className="absolute left-2 top-1/2 flex min-h-[42px] min-w-[42px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75 md:left-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectId(photos[(index + 1) % photos.length].id)}
                aria-label="Seguinte"
                className="absolute right-2 top-1/2 flex min-h-[42px] min-w-[42px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75 md:right-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Footer / Details */}
        <div className="border-t border-[var(--color-line)] bg-white px-4 py-4 md:px-6">
          {editing ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                maxLength={180}
                value={captionDraft}
                onChange={(e) => setCaptionDraft(e.target.value)}
                placeholder="Legenda da fotografia..."
                className="min-h-[42px] flex-1 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-rose-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="min-h-[42px] cursor-pointer rounded-lg px-3 text-xs text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-soft)]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-editorial text-xl font-medium text-[var(--color-ink)]">
                  {photo.legenda || 'Memória da Isis'}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                  Idade nesta fotografia: {idade.texto}
                </p>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] px-3 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Legenda
                  </button>

                  {confirmDelete ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeletePhoto(photo.id);
                          onClose();
                        }}
                        className="min-h-[38px] cursor-pointer rounded-lg bg-[#9f2b40] px-3 text-xs font-semibold text-white"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="min-h-[38px] cursor-pointer rounded-lg px-2 text-xs text-[var(--color-ink-soft)]"
                      >
                        Não
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#9f2b40] hover:bg-[#fcecef]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Apagar
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
