import { ArrowRight, Cake } from 'lucide-react';
import type { PhotoItem } from '../types/album';
import { BotanicalOrnament } from './BotanicalOrnament';

interface EightMonthsSpotlightProps {
  photos: PhotoItem[];
  onOpenLightbox: (id: string) => void;
  onExploreMonth: (monthIndex: number) => void;
}

const FEATURED_CARDS = [
  {
    id: 'curada-m8-vestido-rosa',
    numero: '01',
    titulo: 'Sentada com doçura',
    nota: "Vestido rosa «Mom's Mini», ganchinhos coloridos e o patinho amarelo ao sol da manhã",
    tiltClass: 'md:-rotate-1',
  },
  {
    id: 'curada-m8-descoberta',
    numero: '02',
    titulo: 'Olhar de descoberta',
    nota: 'Apoiando firme as mãozinhas no tapete azul, pronta para explorar cada canto',
    tiltClass: 'md:rotate-1',
  },
] as const;

const DIPTYCH_ID = 'curada-m8-diptico';

export function EightMonthsSpotlight({
  photos,
  onOpenLightbox,
  onExploreMonth,
}: EightMonthsSpotlightProps) {
  const byId = new Map(photos.map((p) => [p.id, p]));
  const availableCards = FEATURED_CARDS.map((card) => ({
    ...card,
    photo: byId.get(card.id) ?? null,
  })).filter(
    (entry): entry is (typeof FEATURED_CARDS)[number] & { photo: PhotoItem } => entry.photo !== null
  );

  const diptych = byId.get(DIPTYCH_ID) ?? null;

  if (availableCards.length === 0 && !diptych) {
    return null;
  }

  return (
    <section
      aria-labelledby="oito-meses-title"
      className="relative overflow-hidden border-b border-[var(--color-line-strong)]/60 bg-gradient-to-b from-[#ffdce9]/80 via-[#f9d5e2] to-[#f4c0d4]/80"
    >
      <div className="pointer-events-none absolute -top-12 -left-12 hidden opacity-20 text-[var(--color-rose-accent)] md:block">
        <BotanicalOrnament variant="wreath" className="h-56 w-56" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
        {/* Editorial celebration header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] text-[#b0185a] uppercase">
              <Cake className="h-4 w-4 shrink-0" />
              <span>25 de dezembro de 2026 · Mesversário de Natal</span>
            </div>

            <h2
              id="oito-meses-title"
              className="font-editorial mt-3 text-4xl font-semibold tracking-tight text-[#b0185a] sm:text-5xl md:text-[3.1rem] md:leading-[1.04]"
            >
              8 meses de vida da Isis
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)] md:text-[0.96rem]">
              Em pleno dia de Natal, a nossa menina completou oito meses de luz, saúde e novas
              descobertas — registados com cores vivas neste destaque especial do álbum.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {diptych && (
              <button
                type="button"
                onClick={() => onOpenLightbox(diptych.id)}
                className="min-h-[44px] cursor-pointer rounded-full border border-[var(--color-line-strong)] bg-white/90 px-5 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-rose-accent)] hover:text-[var(--color-rose-accent)]"
              >
                Abrir díptico
              </button>
            )}
            <button
              type="button"
              onClick={() => onExploreMonth(8)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--color-rose-hover)]"
            >
              <span>Ver capítulo do 8.º mês</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two prominent matted keepsake portraits + compact diptych preview */}
        {availableCards.length > 0 && (
          <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-2 md:gap-8">
            {availableCards.map((card) => {
              const src = card.photo.remoteUrl || card.photo.localDataUrl || '';
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onOpenLightbox(card.photo.id)}
                  className={`group flex cursor-pointer flex-col rounded-sm border border-[var(--color-line-strong)]/70 bg-[#fff5f9] p-3 pb-5 text-left shadow-[0_18px_36px_-22px_rgba(125,17,66,0.38)] transition duration-300 ease-out hover:z-10 hover:-translate-y-1.5 hover:rotate-0 hover:border-[var(--color-rose-accent)] hover:shadow-[0_24px_46px_-24px_rgba(214,40,110,0.45)] ${card.tiltClass}`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-paper-deep)]/40">
                    <img
                      src={src}
                      alt={card.photo.legenda}
                      className="h-full w-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.03]"
                      loading="eager"
                    />
                  </div>
                  <div className="mt-4 px-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-editorial text-2xl font-semibold text-[var(--color-ink)]">
                        {card.titulo}
                      </span>
                      <span className="font-editorial text-sm italic text-[var(--color-rose-accent)]">
                        {card.numero} · 8M
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)] sm:text-sm">
                      {card.nota}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Quiet color echo matching the dress, mat and yellow duck */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-line)]/80 pt-5 text-[11px] tracking-[0.12em] text-[var(--color-ink-muted)] uppercase">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#f8a8c8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#d6286e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#1d78d8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#f4cb24]" />
            </span>
            <span>25 Abr 2026 → 25 Dez 2026 · 8 meses inteiros de amor</span>
          </div>

          {diptych && (
            <button
              type="button"
              onClick={() => onOpenLightbox(diptych.id)}
              className="cursor-pointer font-semibold tracking-[0.1em] text-[var(--color-rose-accent)] transition hover:underline"
            >
              Ver postal duplo em ecrã inteiro →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
