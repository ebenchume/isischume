import { ChevronLeft, ChevronRight, Music, Pause, Play, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PhotoItem } from '../types/album';
import { calcularIdade, formatarDataCurta } from '../utils/dates';
import { lullabyPlayer } from '../utils/lullaby';

interface SlideshowModalProps {
  photos: PhotoItem[];
  startIndex?: number;
  onClose: () => void;
}

export function SlideshowModal({ photos, startIndex = 0, onClose }: SlideshowModalProps) {
  const [index, setIndex] = useState(startIndex);
  const [playing, setPlaying] = useState(true);
  const [musicOn, setMusicOn] = useState(false);

  useEffect(() => {
    return () => {
      lullabyPlayer.stop();
    };
  }, []);

  function toggleMusic() {
    if (musicOn) {
      lullabyPlayer.stop();
      setMusicOn(false);
    } else {
      const started = lullabyPlayer.start();
      setMusicOn(started);
    }
  }

  const safeIndex = photos.length > 0 ? ((index % photos.length) + photos.length) % photos.length : 0;
  const current = photos[safeIndex];
  const currentSrc = current?.localDataUrl || current?.remoteUrl || '';

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((i) => i + 1);
      if (e.key === 'ArrowLeft') setIndex((i) => i - 1);
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!playing || !current || current.tipo === 'video' || photos.length <= 1) return;
    const timer = window.setTimeout(() => {
      setIndex((i) => i + 1);
    }, 4800);
    return () => window.clearTimeout(timer);
  }, [playing, current, safeIndex, photos.length]);

  if (!current) return null;

  const idade = calcularIdade(current.data);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Álbum animado da Isis"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#180e13] text-white"
    >
      {/* Top Bar */}
      <div className="absolute top-0 right-0 left-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 py-4 md:px-6">
        <p className="text-xs text-white/85 tabular-nums">
          {safeIndex + 1} / {photos.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicOn ? 'Silenciar música suave' : 'Tocar música suave'}
            title={musicOn ? 'Silenciar música suave' : 'Música suave'}
            className={`flex min-h-[42px] items-center gap-1.5 cursor-pointer rounded-full px-3 text-xs font-medium transition ${
              musicOn ? 'bg-[var(--color-rose-accent)] text-white' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            {musicOn ? <Music className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">{musicOn ? 'Som ligado' : 'Música'}</span>
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pausar apresentação' : 'Retomar apresentação'}
            className="flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar apresentação"
            className="flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Media Stage */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden p-4 md:p-10">
        {current.tipo === 'video' ? (
          <video
            key={current.id}
            src={currentSrc}
            controls
            autoPlay
            playsInline
            onEnded={() => {
              if (playing && photos.length > 1) setIndex((i) => i + 1);
            }}
            className="max-h-[78vh] max-w-full rounded-lg"
          />
        ) : (
          <img
            key={current.id}
            src={currentSrc}
            alt={current.legenda || 'Fotografia da Isis'}
            referrerPolicy="no-referrer"
            className="slideshow-ken-burns max-h-[82vh] max-w-full rounded-lg object-contain"
          />
        )}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => i - 1)}
              aria-label="Fotografia anterior"
              className="absolute left-3 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/70 md:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => i + 1)}
              aria-label="Fotografia seguinte"
              className="absolute right-3 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/70 md:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption Scrim */}
      <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 pt-10 pb-6 text-center">
        {current.legenda && (
          <p className="font-editorial text-xl text-white md:text-2xl">{current.legenda}</p>
        )}
        <p className="mt-1 text-xs text-white/80 tabular-nums md:text-sm">
          {formatarDataCurta(current.data)} · {idade.texto}
        </p>
      </div>
    </div>
  );
}
