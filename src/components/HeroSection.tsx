import { Bell, ImagePlus, Play, Share2 } from 'lucide-react';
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
}: HeroSectionProps) {
  const todayIso = getTodayIso();
  const idadeHoje = calcularIdade(todayIso);
  const nextMes = getNextMesversario(todayIso);
  const featuredSrc = featuredPhoto?.localDataUrl || featuredPhoto?.remoteUrl || '';

  return (
    <section id="inicio" className="bg-keepsake border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 md:px-8 md:pt-14 md:pb-14">
        {/* Split-screen Hero */}
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium text-[var(--color-ink-muted)] md:text-sm">
              Álbum do primeiro ano · Nasceu a {formatarDataExtenso(birthDetails.dataNascimento)}
            </p>

            <h1 className="font-editorial mt-3 text-[clamp(2.9rem,7vw,5.25rem)] leading-[0.98] font-semibold tracking-tight text-[#b0185a]">
              {birthDetails.nomeCompleto || 'Isis Chume'}
            </h1>

            <p className="font-editorial mt-4 text-xl text-[var(--color-rose-accent)] italic md:text-2xl">
              Hoje tem <span className="tabular-nums not-italic font-medium">{idadeHoje.texto}</span>
            </p>

            <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[var(--color-ink-soft)] md:text-base">
              {birthDetails.mensagemBoasVindas}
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
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-white/80 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-soft)]"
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
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-[#fff2f7]/80 px-3.5 py-2.5 text-sm font-medium text-[var(--color-rose-accent)] transition hover:bg-white"
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Right Keepsake Portrait Frame */}
          <div className="lg:col-span-5">
            <div className="relative flex h-full min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper-soft)] md:min-h-[380px]">
              {featuredPhoto && featuredSrc ? (
                <>
                  {featuredPhoto.tipo === 'video' ? (
                    <video
                      src={featuredSrc}
                      poster={featuredPhoto.posterUrl}
                      muted
                      playsInline
                      loop
                      autoPlay
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <img
                      src={featuredSrc}
                      alt={featuredPhoto.legenda || 'Fotografia em destaque de Isis Chume'}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${
                        featuredPhoto.id === 'curada-rn-primeiro-dia-capa'
                          ? 'object-center'
                          : 'object-top'
                      }`}
                    />
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#6b0d38]/85 via-[#6b0d38]/35 to-transparent p-5 text-white">
                    <p className="font-editorial text-xl leading-snug text-white">
                      {featuredPhoto.legenda || 'Memória em destaque'}
                    </p>
                    <p className="mt-1 text-xs text-pink-50/90 tabular-nums">
                      {calcularIdade(featuredPhoto.data).texto}
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#f4bdd2] to-[#e68fb1] p-8 text-center">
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
                    A fotografia mais recente adicionada pelo administrador aparecerá em destaque aqui.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip (clean unboxed metadata, tabular figures) */}
        <div className="mt-10 grid grid-cols-2 gap-y-5 border-t border-[var(--color-line)] pt-6 md:mt-12 md:grid-cols-4 md:gap-x-8">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Fotografias e vídeos</p>
            <p className="font-editorial mt-1 text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
              {photoCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Meses preenchidos</p>
            <p className="font-editorial mt-1 text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
              {filledMonthsCount} / 13
            </p>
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
    </section>
  );
}
