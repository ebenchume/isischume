import { ArrowRight, Sparkles } from 'lucide-react';
import type { PhotoItem } from '../types/album';
import { BotanicalOrnament } from './BotanicalOrnament';

interface CapulanaSpotlightProps {
  photos: PhotoItem[];
  onOpenLightbox: (id: string) => void;
  onExploreMonth: (monthIndex: number) => void;
}

const STORY_ACTS = [
  {
    id: 'curada-m7-capulana-pensativa',
    roman: 'I',
    titulo: 'Pensativa',
    nota: 'A morder o lábio, perdida em pequenos segredos',
    tiltClass: 'md:-rotate-2',
  },
  {
    id: 'curada-m7-capulana-olhar',
    roman: 'II',
    titulo: 'Olhar doce',
    nota: 'Um fiozinho de esteira nas mãos e olhos atentos',
    tiltClass: 'md:rotate-0 md:-translate-y-2',
  },
  {
    id: 'curada-m7-capulana-sorriso',
    roman: 'III',
    titulo: 'Sorriso radiante',
    nota: 'A gargalhada mais luminosa envolta na capulana',
    tiltClass: 'md:rotate-2',
  },
] as const;

const TRIPTYCH_ID = 'curada-m7-capulana-triptico';

export function CapulanaSpotlight({
  photos,
  onOpenLightbox,
  onExploreMonth,
}: CapulanaSpotlightProps) {
  const byId = new Map(photos.map((p) => [p.id, p]));
  const availableActs = STORY_ACTS.map((act) => ({
    ...act,
    photo: byId.get(act.id) ?? null,
  })).filter((entry): entry is (typeof STORY_ACTS)[number] & { photo: PhotoItem } => entry.photo !== null);

  const triptych = byId.get(TRIPTYCH_ID) ?? null;

  if (availableActs.length === 0 && !triptych) {
    return null;
  }

  return (
    <section
      aria-labelledby="capulana-title"
      className="relative overflow-hidden border-b border-[var(--color-line)] bg-[var(--color-paper-soft)]/50"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 hidden opacity-25 text-[var(--color-rose-accent)] md:block">
        <BotanicalOrnament variant="wreath" className="h-52 w-52" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
        {/* Editorial header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.14em] text-[var(--color-rose-accent)] uppercase">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Ensaio especial · 7 de dezembro de 2026</span>
            </div>

            <h2
              id="capulana-title"
              className="font-editorial mt-3 text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl md:text-[2.65rem] md:leading-[1.08]"
            >
              Raízes &amp; alegria na capulana
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)] md:text-[0.95rem]">
              Em três gestos espontâneos, a Isis mostrou toda a sua doçura envolta em dourado, azul e
              turquesa junto à esteira.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {triptych && (
              <button
                type="button"
                onClick={() => onOpenLightbox(triptych.id)}
                className="min-h-[44px] cursor-pointer rounded-full border border-[var(--color-line-strong)] bg-white/85 px-5 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-rose-accent)] hover:text-[var(--color-rose-accent)]"
              >
                Abrir tríptico
              </button>
            )}
            <button
              type="button"
              onClick={() => onExploreMonth(7)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--color-rose-hover)]"
            >
              <span>Ver série no Mês 7</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3-act keepsake polaroid story strip */}
        {availableActs.length > 0 && (
          <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 md:mt-12 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:pb-2">
            {availableActs.map((act) => {
              const src = act.photo.remoteUrl || act.photo.localDataUrl || '';
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onOpenLightbox(act.photo.id)}
                  className={`group flex w-[78vw] max-w-[320px] shrink-0 snap-center cursor-pointer flex-col rounded-sm border border-[var(--color-line)] bg-[#fff1f6] p-3 pb-5 text-left shadow-[0_14px_32px_-20px_rgba(125,17,66,0.34)] transition duration-300 ease-out hover:z-10 hover:translate-y-[-6px] hover:rotate-0 hover:border-[var(--color-rose-accent)]/75 hover:shadow-[0_22px_40px_-22px_rgba(214,40,110,0.42)] md:w-auto md:max-w-none ${act.tiltClass}`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-paper-deep)]/40">
                    <img
                      src={src}
                      alt={act.photo.legenda}
                      className="h-full w-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="mt-4 px-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
                        {act.titulo}
                      </span>
                      <span className="font-editorial text-sm italic text-[var(--color-rose-accent)]">
                        {act.roman}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {act.nota}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Quiet woven textile color echo */}
        <div className="mt-8 flex items-center justify-center gap-3 text-[11px] tracking-[0.12em] text-[var(--color-ink-muted)] uppercase md:justify-start">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e0a21c]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#1e3a6e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#249ab4]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-rose-accent)]" />
          </span>
          <span>Cores da capulana · 7 meses de Isis</span>
        </div>
      </div>
    </section>
  );
}
