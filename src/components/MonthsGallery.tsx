import { Grid2x2, Heart, ImagePlus, LayoutGrid, MessageCircle, Play, Search, Star, Video, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MonthMeta, PhotoEngagement, PhotoItem } from '../types/album';
import { calcularIdade, formatarDataCurta, getFirstYearMonths, getTodayIso } from '../utils/dates';
import { BotanicalOrnament } from './BotanicalOrnament';

interface MonthsGalleryProps {
  photos: PhotoItem[];
  selectedMonth: number | null; // null = todos, -99 = favoritas
  isAdmin: boolean;
  favoriteIds: string[];
  engagements: Record<string, PhotoEngagement>;
  onSelectMonth: (month: number | null) => void;
  onOpenLightbox: (photoId: string) => void;
  onOpenAddPhotosForMonth: (monthIndex: number) => void;
  onPlayMonthSlideshow: (monthIndex: number | null) => void;
}

const ORNAMENT_CYCLE: Array<'sprig' | 'crescent' | 'blossom'> = ['sprig', 'blossom', 'crescent'];

export function MonthsGallery({
  photos,
  selectedMonth,
  isAdmin,
  favoriteIds,
  engagements,
  onSelectMonth,
  onOpenLightbox,
  onOpenAddPhotosForMonth,
  onPlayMonthSlideshow,
}: MonthsGalleryProps) {
  const months: MonthMeta[] = useMemo(() => getFirstYearMonths(), []);
  const currentAge = calcularIdade(getTodayIso());
  const currentMonthIdx = Math.max(-1, Math.min(12, currentAge.meses));
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'capitulos' | 'linha'>('capitulos');
  const [mediaFilter, setMediaFilter] = useState<'tudo' | 'image' | 'video'>('tudo');

  const photosByMonth = useMemo(() => {
    const map = new Map<number, PhotoItem[]>();
    for (const m of months) map.set(m.index, []);
    for (const p of photos) {
      const target = map.has(p.mes) ? p.mes : Math.max(-1, Math.min(12, calcularIdade(p.data).meses));
      const arr = map.get(target) ?? [];
      arr.push(p);
      map.set(target, arr);
    }
    return map;
  }, [months, photos]);

  const missingEarlyMonths = useMemo(
    () =>
      months.filter(
        (m) => m.index <= currentMonthIdx && (photosByMonth.get(m.index)?.length ?? 0) === 0
      ),
    [months, currentMonthIdx, photosByMonth]
  );

  const scopedPhotos = useMemo(() => {
    if (selectedMonth === -99) {
      return photos.filter((p) => favoriteIds.includes(p.id));
    }
    if (selectedMonth !== null) {
      return photosByMonth.get(selectedMonth) ?? [];
    }
    return photos;
  }, [photos, photosByMonth, selectedMonth, favoriteIds]);

  const mediaCounts = useMemo(() => {
    let images = 0;
    let videos = 0;
    for (const p of scopedPhotos) {
      if (p.tipo === 'video') videos += 1;
      else images += 1;
    }
    return { total: scopedPhotos.length, images, videos };
  }, [scopedPhotos]);

  const activePhotos = useMemo(() => {
    let base = scopedPhotos;
    if (mediaFilter !== 'tudo') {
      base = base.filter((p) => p.tipo === mediaFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.legenda.toLowerCase().includes(q) ||
        p.data.includes(q) ||
        formatarDataCurta(p.data).includes(q)
    );
  }, [scopedPhotos, mediaFilter, searchQuery]);

  const selectedMeta =
    selectedMonth !== null && selectedMonth !== -99
      ? months.find((m) => m.index === selectedMonth)
      : null;

  return (
    <section id="meses" className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--color-line)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            01 · Primeiro ano mês a mês
          </p>
          <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-[var(--color-ink)] md:text-4xl">
            Capítulos de crescimento
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-soft)]">
            Cada mês guarda um espaço delicado para acompanhar a evolução da Isis, desde a espera até ao primeiro aniversário.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {photos.length > 0 && (
            <button
              type="button"
              onClick={() => onPlayMonthSlideshow(selectedMonth)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-soft)] md:text-sm"
            >
              <Play className="h-3.5 w-3.5" />
              {selectedMeta ? `Animar ${selectedMeta.titulo}` : 'Ver álbum animado'}
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => onOpenAddPhotosForMonth(selectedMonth ?? currentMonthIdx)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)] md:text-sm"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Adicionar fotos
            </button>
          )}
        </div>
      </div>

      {/* Search + Media Type Filter + View Mode Toggle */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar (ex.: avô, praia, capulana)…"
            className="min-h-[40px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white/90 pr-9 pl-9 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/75 focus:border-[var(--color-rose-accent)] focus:outline-none md:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar pesquisa"
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-[var(--color-ink-muted)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Media type segmented filter */}
          <div
            role="group"
            aria-label="Filtrar por tipo de registo"
            className="inline-flex items-center gap-0.5 rounded-lg bg-[var(--color-paper-soft)] p-1"
          >
            {(
              [
                { id: 'tudo', label: `Tudo (${mediaCounts.total})` },
                { id: 'image', label: `Fotos (${mediaCounts.images})` },
                { id: 'video', label: `Vídeos (${mediaCounts.videos})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMediaFilter(opt.id)}
                className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors tabular-nums ${
                  mediaFilter === opt.id
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Chapters vs Timeline view toggle (shown on All Months) */}
          {selectedMonth === null && (
            <div
              role="group"
              aria-label="Modo de visualização"
              className="inline-flex items-center gap-0.5 rounded-lg bg-[var(--color-paper-soft)] p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('capitulos')}
                className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors ${
                  viewMode === 'capitulos'
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Capítulos
              </button>
              <button
                type="button"
                onClick={() => setViewMode('linha')}
                className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors ${
                  viewMode === 'linha'
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" />
                Mosaico
              </button>
            </div>
          )}
        </div>
      </div>

      {isAdmin && missingEarlyMonths.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-soft)]">
          <span>Capítulos em falta:</span>
          {missingEarlyMonths.map((m) => (
            <button
              key={m.index}
              type="button"
              onClick={() => onOpenAddPhotosForMonth(m.index)}
              className="cursor-pointer font-semibold text-[var(--color-rose-accent)] underline underline-offset-2 hover:text-[var(--color-rose-hover)]"
            >
              + {m.titulo}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-2" role="tablist" aria-label="Filtrar por mês">
        <button
          type="button"
          role="tab"
          aria-selected={selectedMonth === null}
          onClick={() => onSelectMonth(null)}
          className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors md:text-sm ${
            selectedMonth === null
              ? 'bg-[var(--color-ink)] text-white'
              : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-soft)] hover:bg-[var(--color-rose-tint)] hover:text-[var(--color-ink)]'
          }`}
        >
          Todos ({photos.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={selectedMonth === -99}
          onClick={() => onSelectMonth(-99)}
          className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors md:text-sm ${
            selectedMonth === -99
              ? 'bg-[var(--color-rose-accent)] text-white'
              : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-soft)] hover:bg-[var(--color-rose-tint)] hover:text-[var(--color-ink)]'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${selectedMonth === -99 ? 'fill-current' : ''}`} />
          Favoritas ({favoriteIds.length})
        </button>

        {months.map((m) => {
          const count = photosByMonth.get(m.index)?.length ?? 0;
          const active = selectedMonth === m.index;
          const isCurrent = m.index === currentMonthIdx;
          return (
            <button
              key={m.index}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectMonth(m.index)}
              className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors md:text-sm ${
                active
                  ? 'bg-[var(--color-rose-accent)] text-white'
                  : isCurrent
                    ? 'border border-[var(--color-rose-accent)]/45 bg-[var(--color-rose-tint)]/65 text-[var(--color-ink)] hover:bg-[var(--color-rose-tint)]'
                    : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-soft)] hover:bg-[var(--color-rose-tint)] hover:text-[var(--color-ink)]'
              }`}
            >
              {m.index === -1 ? 'Espera' : m.index === 0 ? 'RN' : `${m.index}m`}
              {count > 0 ? ` (${count})` : ''}
            </button>
          );
        })}
      </div>

      {/* Month Spaces Grid (when viewing all months in Capítulos mode) */}
      {selectedMonth === null && viewMode === 'capitulos' && !searchQuery.trim() && mediaFilter === 'tudo' && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {months.map((m, idx) => {
            const list = photosByMonth.get(m.index) ?? [];
            const cover = list[0];
            const coverSrc = cover?.localDataUrl || cover?.remoteUrl || '';
            const isCurrent = m.index === currentMonthIdx;
            const ornament = ORNAMENT_CYCLE[idx % ORNAMENT_CYCLE.length];

            return (
              <article
                key={m.index}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                  isCurrent
                    ? 'border-[var(--color-rose-accent)]/55 shadow-sm'
                    : 'border-[var(--color-line)] hover:border-[var(--color-line-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectMonth(m.index)}
                  className="flex flex-1 cursor-pointer flex-col text-left"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-paper-soft)]">
                    {cover && coverSrc ? (
                      <>
                        {cover.tipo === 'video' ? (
                          <video
                            src={coverSrc}
                            poster={cover.posterUrl}
                            muted
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <img
                            src={coverSrc}
                            alt={cover.legenda || `Fotografia de Isis — ${m.titulo}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#f4bdd2] to-[#e48cb0] p-4 text-[var(--color-rose-accent)]/85">
                        <BotanicalOrnament variant={ornament} className="h-16 w-16" />
                        <span className="font-editorial mt-2 text-lg text-[var(--color-ink-muted)] tabular-nums">
                          {m.numeroLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                      <span>{m.subtitulo}</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-[var(--color-rose-accent)]">Mês atual</span>
                        </>
                      )}
                    </p>
                    <h3 className="font-editorial mt-1 text-xl font-semibold text-[var(--color-ink)]">
                      {m.titulo}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                      {m.dicaFoto}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3 text-xs text-[var(--color-ink-muted)]">
                      <span className="tabular-nums">
                        {list.length === 0
                          ? 'Sem fotos ainda'
                          : `${list.length} ${list.length === 1 ? 'foto' : 'fotos'}`}
                      </span>
                      <span className="font-medium text-[var(--color-rose-accent)] transition-transform group-hover:translate-x-0.5">
                        Abrir →
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Selected Month Header Detail */}
      {selectedMeta && (
        <div className="mt-8 rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper-soft)]/70 p-5 md:p-7">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                {selectedMeta.subtitulo}
                {selectedMeta.index === currentMonthIdx && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="font-semibold text-[var(--color-rose-accent)]">Mês atual</span>
                  </>
                )}
              </p>
              <h3 className="font-editorial mt-1 text-3xl font-semibold text-[var(--color-ink)]">
                {selectedMeta.titulo}
              </h3>
              <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--color-ink-soft)]">
                {selectedMeta.dicaFoto}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectMonth(null)}
              className="min-h-[40px] w-fit cursor-pointer whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-white px-4 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper)]"
            >
              ← Ver todos os meses
            </button>
          </div>
        </div>
      )}

      {/* Photo Masonry Gallery */}
      {(activePhotos.length > 0 || selectedMonth !== null) && (
        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-editorial text-2xl font-semibold text-[var(--color-ink)]">
              {selectedMeta ? `Galeria · ${selectedMeta.titulo}` : 'Todas as fotografias'}
            </h3>
            <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
              {activePhotos.length} {activePhotos.length === 1 ? 'registo' : 'registos'}
            </span>
          </div>

          {activePhotos.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-line-strong)] bg-[var(--color-paper-soft)]/50 px-6 py-12 text-center">
              <BotanicalOrnament variant="blossom" className="h-16 w-16 text-[var(--color-rose-accent)]/60" />
              <p className="font-editorial mt-3 text-2xl text-[var(--color-ink)]">
                Este capítulo ainda espera a sua primeira fotografia
              </p>
              <p className="mt-1.5 max-w-[46ch] text-sm text-[var(--color-ink-soft)]">
                {selectedMeta?.dicaFoto ||
                  'Quando o administrador adicionar fotografias ou vídeos MP4, aparecerão aqui organizados automaticamente por mês.'}
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onOpenAddPhotosForMonth(selectedMonth ?? currentMonthIdx)}
                  className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)]"
                >
                  <ImagePlus className="h-4 w-4" />
                  Adicionar foto neste mês
                </button>
              )}
            </div>
          ) : (
            (() => {
              const wideFeature = activePhotos.find((f) => f.id === 'curada-m7-capulana-triptico');
              const masonryPhotos = wideFeature
                ? activePhotos.filter((f) => f.id !== wideFeature.id)
                : activePhotos;
              const wideAge = wideFeature ? calcularIdade(wideFeature.data) : null;
              return (
                <>
                  {wideFeature && (
                    <figure className="mb-6 overflow-hidden rounded-2xl border border-[var(--color-line)] bg-white transition-colors hover:border-[var(--color-line-strong)]">
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(wideFeature.id)}
                        className="group block w-full cursor-pointer text-left"
                      >
                        <div className="bg-[var(--color-paper)]">
                          <img
                            src={wideFeature.localDataUrl || wideFeature.remoteUrl || ''}
                            alt={wideFeature.legenda || 'Tríptico especial na capulana'}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="block w-full transition-transform duration-500 group-hover:scale-[1.01]"
                          />
                        </div>
                        <figcaption className="flex flex-col gap-1 border-t border-[var(--color-line)]/70 p-4 sm:flex-row sm:items-baseline sm:justify-between">
                          <p className="font-editorial text-lg font-semibold text-[var(--color-ink)]">
                            {wideFeature.legenda}
                          </p>
                          <p className="shrink-0 text-xs text-[var(--color-ink-muted)] tabular-nums">
                            {formatarDataCurta(wideFeature.data)}
                            {wideAge ? ` · ${wideAge.texto}` : ''}
                          </p>
                        </figcaption>
                      </button>
                    </figure>
                  )}

                  <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
                    {masonryPhotos.map((foto) => {
                const src = foto.localDataUrl || foto.remoteUrl || '';
                const idadeNaFoto = calcularIdade(foto.data);
                return (
                  <figure
                    key={foto.id}
                    className="mb-4 break-inside-avoid overflow-hidden rounded-xl border border-[var(--color-line)] bg-white transition-colors hover:border-[var(--color-line-strong)]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(foto.id)}
                      className="group block w-full cursor-pointer text-left"
                    >
                      <div className="relative bg-[var(--color-paper-soft)]">
                        {foto.tipo === 'video' ? (
                          <div className="relative">
                            <video
                              src={src}
                              poster={foto.posterUrl}
                              muted
                              playsInline
                              preload="metadata"
                              className="block w-full"
                            />
                            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-1 text-[11px] font-medium text-white">
                              <Video className="h-3 w-3" />
                              Vídeo
                            </span>
                          </div>
                        ) : (
                          <img
                            src={src}
                            alt={foto.legenda || `Fotografia da Isis em ${formatarDataCurta(foto.data)}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="block w-full transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        )}
                      </div>
                      <figcaption className="p-3.5">
                        {foto.legenda && (
                          <p className="text-sm font-medium text-[var(--color-ink)]">{foto.legenda}</p>
                        )}
                        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
                          <span>
                            {formatarDataCurta(foto.data)} · {idadeNaFoto.texto}
                          </span>
                          {((engagements[foto.id]?.likes ?? 0) > 0 ||
                            (engagements[foto.id]?.comments.length ?? 0) > 0 ||
                            favoriteIds.includes(foto.id)) && (
                            <span className="inline-flex shrink-0 items-center gap-2 text-[var(--color-rose-accent)]">
                              {favoriteIds.includes(foto.id) && <Star className="h-3 w-3 fill-current" />}
                              {(engagements[foto.id]?.likes ?? 0) > 0 && (
                                <span className="inline-flex items-center gap-0.5">
                                  <Heart className="h-3 w-3 fill-current" />
                                  {engagements[foto.id].likes}
                                </span>
                              )}
                              {(engagements[foto.id]?.comments.length ?? 0) > 0 && (
                                <span className="inline-flex items-center gap-0.5">
                                  <MessageCircle className="h-3 w-3" />
                                  {engagements[foto.id].comments.length}
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </figcaption>
                    </button>
                  </figure>
                );
              })}
                  </div>
                </>
              );
            })()
          )}
        </div>
      )}
    </section>
  );
}
