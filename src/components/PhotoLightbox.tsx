import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Heart,
  ImageDown,
  MessageCircle,
  Save,
  Share2,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PhotoEngagement, PhotoItem } from '../types/album';
import { calcularIdade, formatarDataExtenso, getMonthLabel } from '../utils/dates';
import { downloadPhotoPostcard } from '../utils/postcard';

interface PhotoLightboxProps {
  photos: PhotoItem[];
  activeId: string;
  isAdmin: boolean;
  childName?: string;
  favoriteIds: string[];
  engagements: Record<string, PhotoEngagement>;
  onClose: () => void;
  onSelectId: (id: string) => void;
  onUpdateCaption: (id: string, legenda: string) => Promise<void>;
  onDeletePhoto: (id: string) => Promise<void>;
  onToggleFavorite: (id: string) => Promise<void>;
  onLikePhoto: (id: string) => Promise<void>;
  onAddComment: (id: string, autor: string, texto: string) => Promise<void>;
  onNotifyToast: (texto: string, tipo?: 'info' | 'sucesso' | 'erro') => void;
}

export function PhotoLightbox({
  photos,
  activeId,
  isAdmin,
  childName = 'Isis Chume',
  favoriteIds,
  engagements,
  onClose,
  onSelectId,
  onUpdateCaption,
  onDeletePhoto,
  onToggleFavorite,
  onLikePhoto,
  onAddComment,
  onNotifyToast,
}: PhotoLightboxProps) {
  const index = photos.findIndex((p) => p.id === activeId);
  const photo = index >= 0 ? photos[index] : null;
  const [editing, setEditing] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentAutor, setCommentAutor] = useState('');
  const [commentTexto, setCommentTexto] = useState('');
  const [creatingPostcard, setCreatingPostcard] = useState(false);

  useEffect(() => {
    setEditing(false);
    setConfirmDelete(false);
    setCaptionDraft(photo?.legenda ?? '');
  }, [activeId, photo?.legenda]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (editing) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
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
  const isFav = favoriteIds.includes(photo.id);
  const engagement = engagements[photo.id] ?? { likes: 0, comments: [] };

  async function handleSave() {
    if (!photo) return;
    await onUpdateCaption(photo.id, captionDraft.trim());
    setEditing(false);
  }

  function handleDownloadRaw() {
    if (!photo || !src) return;
    const link = document.createElement('a');
    link.href = src;
    link.download = `isis-${photo.data}.${photo.tipo === 'video' ? 'mp4' : 'jpg'}`;
    link.click();
    onNotifyToast('Transferência iniciada.', 'info');
  }

  async function handlePostcard() {
    if (!photo || photo.tipo !== 'image') return;
    setCreatingPostcard(true);
    try {
      await downloadPhotoPostcard(photo, childName);
      onNotifyToast('Postal de recordação guardado.', 'sucesso');
    } catch (err) {
      onNotifyToast(err instanceof Error ? err.message : 'Erro ao criar postal.', 'erro');
    } finally {
      setCreatingPostcard(false);
    }
  }

  function handleShareWhatsApp() {
    if (!photo) return;
    const url = window.location.origin;
    const text = encodeURIComponent(
      `${childName} · ${photo.legenda || 'Memória especial'} (${formatarDataExtenso(photo.data)}). Veja no álbum: ${url}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!photo || !commentTexto.trim()) return;
    await onAddComment(photo.id, commentAutor.trim() || 'Família', commentTexto.trim());
    setCommentTexto('');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualização da fotografia"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c0618]/92 p-3 backdrop-blur-sm md:p-6"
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
        <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[#1b0812]">
          {photo.tipo === 'video' ? (
            <video src={src} poster={photo.posterUrl} controls playsInline className="max-h-[54dvh] max-w-full" />
          ) : (
            <img
              src={src}
              alt={photo.legenda || `Fotografia de ${childName}`}
              referrerPolicy="no-referrer"
              className="max-h-[54dvh] max-w-full object-contain"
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

        {/* Footer / Details + Reactions + Comments */}
        <div className="max-h-[40dvh] overflow-y-auto border-t border-[var(--color-line)] bg-[#fff4f8] px-4 py-4 md:px-6">
          {editing ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                maxLength={180}
                value={captionDraft}
                onChange={(e) => setCaptionDraft(e.target.value)}
                placeholder="Legenda da fotografia..."
                className="min-h-[42px] flex-1 rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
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
            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
                    {photo.legenda || `Memória da ${childName}`}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                    Idade nesta fotografia: {idade.texto}
                  </p>
                </div>

                {/* Engagement & Share Bar */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void onLikePhoto(photo.id)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-2.5 text-xs font-semibold text-[var(--color-rose-accent)] hover:bg-[var(--color-paper-soft)] tabular-nums"
                  >
                    <Heart className={`h-3.5 w-3.5 ${engagement.likes > 0 ? 'fill-current' : ''}`} />
                    {engagement.likes}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommentsOpen((v) => !v)}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium tabular-nums ${
                      commentsOpen
                        ? 'border-[var(--color-rose-accent)] bg-[var(--color-paper-soft)] text-[var(--color-ink)]'
                        : 'border-[var(--color-line-strong)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]'
                    }`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {engagement.comments.length}
                  </button>

                  <button
                    type="button"
                    onClick={() => void onToggleFavorite(photo.id)}
                    title={isFav ? 'Remover dos favoritos' : 'Marcar como favorita'}
                    aria-label={isFav ? 'Remover dos favoritos' : 'Marcar como favorita'}
                    className={`inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border transition ${
                      isFav
                        ? 'border-[var(--color-rose-accent)] bg-[var(--color-rose-accent)] text-white'
                        : 'border-[var(--color-line-strong)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                  </button>

                  {photo.tipo === 'image' && (
                    <button
                      type="button"
                      disabled={creatingPostcard}
                      onClick={() => void handlePostcard()}
                      title="Gerar postal de recordação (PNG)"
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-2.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)] disabled:opacity-60"
                    >
                      <ImageDown className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{creatingPostcard ? 'A gerar…' : 'Postal'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadRaw}
                    title="Baixar ficheiro original"
                    aria-label="Baixar ficheiro"
                    className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[var(--color-line-strong)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    title="Partilhar no WhatsApp"
                    aria-label="Partilhar no WhatsApp"
                    className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[var(--color-line-strong)] bg-white text-[var(--color-rose-accent)] hover:bg-[var(--color-paper-soft)]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Admin quick edit/delete row */}
              {isAdmin && (
                <div className="flex items-center gap-2 border-t border-[var(--color-line)]/55 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Editar legenda
                  </button>

                  {confirmDelete ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeletePhoto(photo.id);
                          onClose();
                        }}
                        className="min-h-[34px] cursor-pointer rounded-lg bg-[#9f2b40] px-3 text-xs font-semibold text-white"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="min-h-[34px] cursor-pointer rounded-lg px-2 text-xs text-[var(--color-ink-soft)]"
                      >
                        Não
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#9f2b40] hover:bg-[#fcecef]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Apagar
                    </button>
                  )}
                </div>
              )}

              {/* Short family comments */}
              {commentsOpen && (
                <div className="space-y-2.5 border-t border-[var(--color-line)]/65 pt-3">
                  {engagement.comments.length === 0 ? (
                    <p className="text-xs italic text-[var(--color-ink-muted)]">
                      Ainda não há comentários nesta memória. Deixe a primeira palavra!
                    </p>
                  ) : (
                    <ul className="max-h-36 space-y-2 overflow-y-auto pr-1">
                      {engagement.comments.map((c) => (
                        <li key={c.id} className="rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-xs">
                          <span className="font-semibold text-[var(--color-ink)]">{c.autor}: </span>
                          <span className="text-[var(--color-ink-soft)]">{c.texto}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form onSubmit={(e) => void handleSubmitComment(e)} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      maxLength={40}
                      value={commentAutor}
                      onChange={(e) => setCommentAutor(e.target.value)}
                      placeholder="Seu nome"
                      className="min-h-[38px] rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-xs sm:w-36"
                    />
                    <input
                      type="text"
                      maxLength={240}
                      value={commentTexto}
                      onChange={(e) => setCommentTexto(e.target.value)}
                      placeholder="Escreva um comentário carinhoso…"
                      required
                      className="min-h-[38px] flex-1 rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] cursor-pointer rounded-lg bg-[var(--color-rose-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
                    >
                      Enviar
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
