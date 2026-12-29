import { Bell, ImagePlus, Maximize2, Play, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { BirthDetails, PhotoItem } from '../types/album';
import { calcularIdade, formatarDataExtenso, getNextMesversario, getTodayIso } from '../utils/dates';
import { BotanicalOrnament } from './BotanicalOrnament';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroSectionProps {
  birthDetails: BirthDetails;
  featuredPhoto: PhotoItem | null;
  photoCount: number;
  messageCount: number;
  diaryCount: number;
  filledMonthsCount: number;
  isAdmin: boolean;
  currentMonthHasPhotos: boolean;
  onPlaySlideshow: () => void;
  onOpenAddPhotos: () => void;
  onOpenReminders: () => void;
  onJumpToMessages: () => void;
  onOpenCoverLightbox?: (photoId: string) => void;
}

export function HeroSection({
  birthDetails,
  featuredPhoto,
  photoCount,
  messageCount,
  diaryCount,
  filledMonthsCount,
  isAdmin,
  currentMonthHasPhotos,
  onPlaySlideshow,
  onOpenAddPhotos,
  onOpenReminders,
  onJumpToMessages,
  onOpenCoverLightbox,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const todayIso = getTodayIso();
  const idadeHoje = calcularIdade(todayIso);
  const nextMes = getNextMesversario(todayIso);
  const featuredSrc = featuredPhoto?.localDataUrl || featuredPhoto?.remoteUrl || '';
  const totalChapters = 13;
  const fillPercent = Math.min(100, Math.round((filledMonthsCount / totalChapters) * 100));

  const isCapulanaCover =
    featuredPhoto?.id === 'curada-capa-oficial' || featuredPhoto?.id === 'curada-m7-capulana-olhar';
  const coverObjectPos = isCapulanaCover
    ? 'object-[50%_22%]'
    : featuredPhoto?.id === 'curada-rn-primeiro-dia-capa'
      ? 'object-center'
      : 'object-top';

  const ribbonItems = [
    birthDetails.nomeCompleto || 'Isis Chume',
    `${formatarDataExtenso(birthDetails.dataNascimento)} · ${birthDetails.horaNascimento}`,
    birthDetails.localNascimento,
    `${birthDetails.pesoNascimento} · ${birthDetails.alturaNascimento}`,
    'Álbum do primeiro ano',
    'Feliz Natal e Próspero 2027',
  ];

  return (
    <section id="inicio" className="bg-keepsake border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-6xl px-4 pt-7 pb-10 md:px-8 md:pt-12 md:pb-12">
        {/* Split-screen Hero */}
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium text-[var(--color-ink-muted)] md:text-sm">
              Álbum do primeiro ano
              <span aria-hidden="true"> · </span>
              Nasceu a {formatarDataExtenso(birthDetails.dataNascimento)}
            </p>

            <h1 className="font-editorial mt-3 text-[clamp(3rem,7.2vw,5.4rem)] leading-[0.97] font-semibold tracking-tight text-[#b0185a]">
              {birthDetails.nomeCompleto || 'Isis Chume'}
            </h1>

            <p className="font-editorial mt-3 text-xl text-[var(--color-rose-accent)] italic md:text-2xl">
              Hoje tem <span className="font-medium not-italic tabular-nums">{idadeHoje.texto}</span>
            </p>

            <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[var(--color-ink-soft)] md:text-base">
              {birthDetails.mensagemBoasVindas}
            </p>

            <p className="mt-3 text-xs text-[var(--color-ink-muted)] tabular-nums">
              {birthDetails.localNascimento}
              <span aria-hidden="true"> · </span>
              {birthDetails.horaNascimento}
              <span aria-hidden="true"> · </span>
              {birthDetails.pesoNascimento}
              <span aria-hidden="true"> · </span>
              {birthDetails.alturaNascimento}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {photoCount > 0 ? (
                <button
                  type="button"
                  onClick={onPlaySlideshow}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Ver álbum animado
                </button>
              ) : (
                <button
                  type="button"
                  onClick={isAdmin ? onOpenAddPhotos : onJumpToMessages}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)]"
                >
                  <ImagePlus className="h-4 w-4" />
                  {isAdmin ? 'Adicionar primeira foto' : 'Deixar uma mensagem'}
                </button>
              )}

              {photoCount > 0 && isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAddPhotos}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-white/85 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-white"
                >
                  <ImagePlus className="h-4 w-4" />
                  Adicionar fotos
                </button>
              )}

              <button
                type="button"
                onClick={onOpenReminders}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--color-ink-soft)] underline-offset-4 transition-colors hover:text-[var(--color-rose-accent)] hover:underline"
              >
                <Bell className="h-4 w-4" />
                {currentMonthHasPhotos ? 'Lembretes mensais' : 'Ativar lembrete do mês'}
              </button>

              <PWAInstallButton variant="hero" />

              <button
                type="button"
                onClick={() => {
                  const text = encodeURIComponent(
                    `Veja o álbum do primeiro ano de ${birthDetails.nomeCompleto || 'Isis Chume'}: ${window.location.origin}`
                  );
                  window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
                }}
                aria-label="Partilhar álbum no WhatsApp"
                title="Partilhar no WhatsApp"
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-[#fff5f9]/90 px-3.5 py-2.5 text-sm font-medium text-[var(--color-rose-accent)] transition hover:bg-white"
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Right Matted Keepsake Cover Frame */}
          <div className="flex flex-col justify-center lg:col-span-5">
            {featuredPhoto && featuredSrc && !imgFailed ? (
              <button
                type="button"
                onClick={() => onOpenCoverLightbox?.(featuredPhoto.id)}
                className="group relative flex h-full w-full cursor-pointer flex-col rounded-2xl bg-[#fff5f9] p-2.5 text-left shadow-[0_24px_48px_-24px_rgba(125,17,66,0.42)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_28px_56px_-24px_rgba(176,24,90,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <div className="relative aspect-[3/4] w-full flex-1 overflow-hidden rounded-xl bg-[var(--color-paper-soft)] lg:aspect-auto lg:min-h-[440px]">
                  {featuredPhoto.tipo === 'video' ? (
                    <video
                      src={featuredSrc}
                      poster={featuredPhoto.posterUrl}
                      muted
                      playsInline
                      loop
                      autoPlay
                      className={`h-full w-full object-cover ${coverObjectPos}`}
                    />
                  ) : (
                    <img
                      src={featuredSrc}
                      alt={featuredPhoto.legenda || 'Capa oficial do álbum de Isis Chume'}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] ${coverObjectPos}`}
                    />
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#6b0d38]/65 text-white opacity-90 backdrop-blur-sm transition group-hover:bg-[var(--color-rose-accent)] md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </span>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#5d0c31]/85 via-[#5d0c31]/35 to-transparent p-5 text-white">
                    <p className="font-editorial text-xl leading-snug text-white">
                      {isCapulanaCover
                        ? 'Isis Chume · Capa oficial do álbum'
                        : featuredPhoto.legenda || 'Memória em destaque'}
                    </p>
                    <p className="mt-1 text-xs text-pink-50/90 tabular-nums">
                      {calcularIdade(featuredPhoto.data).texto}
                      <span aria-hidden="true"> · </span>
                      Toque para ampliar
                    </p>
                  </div>
                </div>
              </button>
            ) : (
              <div className="flex h-full min-h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-[var(--color-line)] bg-gradient-to-b from-[#f4bdd2] to-[#e68fb1] p-8 text-center">
                <div className="relative flex items-center justify-center text-[var(--color-rose-accent)]/70">
                  <BotanicalOrnament variant="wreath" className="h-44 w-44 md:h-52 md:w-52" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-editorial text-6xl font-medium tracking-tight text-[var(--color-ink)]">
                      I
                    </span>
                    <span className="mt-1 text-[11px] font-medium text-[var(--color-ink-muted)] tabular-nums">
                      25 · 04 · 2026
                    </span>
                  </div>
                </div>
                <p className="font-editorial mt-4 text-xl text-[var(--color-ink)]">
                  Primeiro ano de memórias
                </p>
                <p className="mt-1 max-w-[28ch] text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  A fotografia escolhida como capa aparece em destaque aqui.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full-width 4-column summary strip (clean unboxed metadata, tabular figures) */}
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--color-line)] pt-6 md:mt-12 md:grid-cols-4 md:gap-x-8">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Fotografias e vídeos</p>
            <p className="font-editorial mt-1 text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
              {photoCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Meses preenchidos</p>
            <p className="font-editorial mt-1 text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
              {filledMonthsCount} / {totalChapters}
            </p>
            <div
              className="mt-2 h-1 w-full max-w-[140px] overflow-hidden rounded-full bg-[var(--color-line)]/45"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-[var(--color-rose-accent)] transition-all duration-300"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Mensagens e diário</p>
            <p className="font-editorial mt-1 text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
              {messageCount + diaryCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Próximo mesversário</p>
            <p className="font-editorial mt-1 text-2xl font-semibold text-[var(--color-rose-accent)] tabular-nums md:text-[26px]">
              {nextMes.ehHoje
                ? `Hoje · ${nextMes.proximoMes}m`
                : `Em ${nextMes.diasRestantes} ${nextMes.diasRestantes === 1 ? 'dia' : 'dias'}`}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle editorial ribbon divider */}
      <div
        aria-hidden="true"
        className="keepsake-marquee overflow-hidden border-t border-[var(--color-line)]/75 bg-[#f4c0d4]/55 py-2.5 text-xs font-medium text-[var(--color-ink-soft)]"
      >
        <div className="keepsake-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-6 pr-6">
              {ribbonItems.map((item, idx) => (
                <span key={`${dup}-${idx}`} className="flex items-center gap-6 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="text-[var(--color-rose-accent)]">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
