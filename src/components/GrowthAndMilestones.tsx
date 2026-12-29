import { CheckCircle2, Circle, Plus, Ruler, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GrowthRecord, MilestoneItem, PhotoItem } from '../types/album';
import { calcularIdade, formatarDataCurta, getTodayIso } from '../utils/dates';
import { createId } from '../utils/media';

interface GrowthAndMilestonesProps {
  growth: GrowthRecord[];
  milestones: MilestoneItem[];
  photos: PhotoItem[];
  isAdmin: boolean;
  onSaveGrowth: (item: GrowthRecord) => Promise<void>;
  onDeleteGrowth: (id: string) => Promise<void>;
  onSaveMilestone: (item: MilestoneItem) => Promise<void>;
  onDeleteMilestone: (id: string) => Promise<void>;
  onOpenLightbox: (photoId: string) => void;
}

function GrowthChart({ records }: { records: GrowthRecord[] }) {
  const sorted = useMemo(
    () => [...records].sort((a, b) => a.data.localeCompare(b.data)),
    [records]
  );

  const width = 560;
  const height = 190;
  const padX = 46;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const weights = sorted.map((r) => r.pesoGr);
  const minW = Math.min(...weights, 2500) - 200;
  const maxW = Math.max(...weights, 8500) + 400;

  const points = sorted.map((r, i) => {
    const x = sorted.length === 1 ? width / 2 : padX + (i / (sorted.length - 1)) * plotW;
    const ratio = (r.pesoGr - minW) / Math.max(1, maxW - minW);
    const y = padY + plotH - ratio * plotH;
    return { x, y, rec: r };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[300px]"
        role="img"
        aria-label="Gráfico de evolução do peso da Isis"
      >
        <defs>
          <linearGradient id="isisPinkArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d6286e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d6286e" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((t) => {
          const y = padY + plotH - t * plotH;
          const val = Math.round(minW + t * (maxW - minW));
          return (
            <g key={t}>
              <line
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="#d982a4"
                strokeDasharray="4 4"
                strokeOpacity="0.45"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#9e1c57"
              >
                {(val / 1000).toFixed(1)}kg
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#isisPinkArea)" />}
        {points.length > 1 && (
          <path d={linePath} fill="none" stroke="#d6286e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        )}

        {points.map((p) => (
          <g key={p.rec.id}>
            <circle cx={p.x} cy={p.y} r="6" fill="#d6286e" stroke="#fff5f9" strokeWidth="2.5" />
            <text
              x={p.x}
              y={p.y - 12}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#7d1142"
            >
              {p.rec.pesoGr} gr
            </text>
            <text
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              fontSize="10.5"
              fill="#b02867"
            >
              {p.rec.mes === 0 ? 'RN' : `${p.rec.mes}m`}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function GrowthAndMilestones({
  growth,
  milestones,
  photos,
  isAdmin,
  onSaveGrowth,
  onDeleteGrowth,
  onSaveMilestone,
  onDeleteMilestone,
  onOpenLightbox,
}: GrowthAndMilestonesProps) {
  const [growthFormOpen, setGrowthFormOpen] = useState(false);
  const [data, setData] = useState(getTodayIso());
  const [pesoGr, setPesoGr] = useState('');
  const [alturaCm, setAlturaCm] = useState('');
  const [perimetroCm, setPerimetroCm] = useState('');
  const [nota, setNota] = useState('');

  const [msFormOpen, setMsFormOpen] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msDate, setMsDate] = useState(getTodayIso());
  const [msPhotoId, setMsPhotoId] = useState('');

  const sortedGrowth = useMemo(
    () => [...growth].sort((a, b) => b.data.localeCompare(a.data)),
    [growth]
  );
  const latest = sortedGrowth[0];
  const photoMap = useMemo(() => new Map(photos.map((p) => [p.id, p])), [photos]);
  const completedCount = milestones.filter((m) => m.concluido).length;

  async function handleSubmitGrowth(e: React.FormEvent) {
    e.preventDefault();
    const w = Number(pesoGr);
    const hasHeight = alturaCm.trim() !== '';
    const h = hasHeight ? Number(alturaCm) : null;
    if (!Number.isFinite(w) || w <= 0) return;
    if (h !== null && (!Number.isFinite(h) || h <= 0)) return;
    const age = calcularIdade(data);
    await onSaveGrowth({
      id: createId('cresc'),
      data,
      mes: Math.max(0, Math.min(12, age.meses)),
      pesoGr: Math.round(w),
      alturaCm: h !== null ? Math.round(h * 10) / 10 : null,
      perimetroCm: perimetroCm ? Math.round(Number(perimetroCm) * 10) / 10 : null,
      nota: nota.trim(),
    });
    setPesoGr('');
    setAlturaCm('');
    setPerimetroCm('');
    setNota('');
    setGrowthFormOpen(false);
  }

  async function handleSubmitMilestone(e: React.FormEvent) {
    e.preventDefault();
    if (!msTitle.trim()) return;
    await onSaveMilestone({
      id: createId('marco'),
      titulo: msTitle.trim(),
      descricao: msDesc.trim() || 'Um marco especial no primeiro ano da Isis.',
      data: msDate || undefined,
      fotoId: msPhotoId || undefined,
      concluido: true,
    });
    setMsTitle('');
    setMsDesc('');
    setMsPhotoId('');
    setMsFormOpen(false);
  }

  return (
    <section id="jornada" className="border-t border-[var(--color-line)] bg-[var(--color-paper-soft)]/45">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        {/* Growth Chart */}
        <div className="flex flex-col gap-4 border-b border-[var(--color-line)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              Crescimento &amp; marcos · Mês a mês
            </p>
            <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-[var(--color-ink)] md:text-4xl">
              Evolução e primeiras vezes
            </h2>
            <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-soft)]">
              Acompanhe o crescimento da Isis desde os <strong className="font-semibold">3000 gr e 50 cm</strong> de nascença e celebre cada nova conquista.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setGrowthFormOpen((v) => !v)}
              className="inline-flex min-h-[42px] w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-rose-hover)]"
            >
              <Ruler className="h-4 w-4" />
              Registar medição
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[var(--color-line)] bg-[#fff2f7] p-5 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-editorial text-2xl font-semibold text-[var(--color-ink)]">
                Curva de peso
              </h3>
              {latest && (
                <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                  Último registo:{' '}
                  <strong className="text-[var(--color-ink)]">
                    {(latest.pesoGr / 1000).toLocaleString('pt-PT', { maximumFractionDigits: 2 })} kg
                  </strong>
                  {latest.alturaCm ? (
                    <>
                      {' · '}
                      <strong className="text-[var(--color-ink)]">{latest.alturaCm} cm</strong>
                    </>
                  ) : null}{' '}
                  ({formatarDataCurta(latest.data)})
                </p>
              )}
            </div>
            <GrowthChart records={growth} />
          </div>

          <div className="rounded-2xl border border-[var(--color-line)] bg-[#fff2f7] p-5 lg:col-span-4">
            <h3 className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
              Registos recentes
            </h3>
            <ul className="mt-3 max-h-[210px] space-y-2.5 overflow-y-auto pr-1">
              {sortedGrowth.map((rec) => (
                <li
                  key={rec.id}
                  className="flex items-start justify-between gap-2 border-b border-[var(--color-line)]/60 pb-2 text-xs last:border-b-0"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-ink)] tabular-nums">
                      {(rec.pesoGr / 1000).toLocaleString('pt-PT', { maximumFractionDigits: 2 })} kg ({rec.pesoGr} gr)
                      {rec.alturaCm ? ` · ${rec.alturaCm} cm` : ''}
                      {rec.perimetroCm ? ` · PC ${rec.perimetroCm} cm` : ''}
                    </p>
                    <p className="text-[var(--color-ink-muted)] tabular-nums">
                      {formatarDataCurta(rec.data)} · {rec.mes === 0 ? 'Nascimento' : `${rec.mes}.º mês`}
                    </p>
                    {rec.nota && <p className="mt-0.5 text-[var(--color-ink-soft)]">{rec.nota}</p>}
                  </div>
                  {isAdmin && rec.id !== 'crescimento-nascimento' && (
                    <button
                      type="button"
                      onClick={() => void onDeleteGrowth(rec.id)}
                      aria-label="Remover medição"
                      className="cursor-pointer rounded p-1 text-[var(--color-ink-muted)] hover:text-[#a11b44]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {growthFormOpen && isAdmin && (
          <form
            onSubmit={(e) => void handleSubmitGrowth(e)}
            className="animate-soft-in mt-5 grid gap-3 rounded-2xl border border-[var(--color-line-strong)] bg-white p-5 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Data</label>
              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Peso (gr)</label>
              <input
                type="number"
                min="500"
                max="20000"
                value={pesoGr}
                onChange={(e) => setPesoGr(e.target.value)}
                placeholder="Ex.: 7800"
                required
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Comprimento (cm)</label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="120"
                value={alturaCm}
                onChange={(e) => setAlturaCm(e.target.value)}
                placeholder="Opcional (cm)"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Perímetro craniano</label>
              <input
                type="number"
                step="0.1"
                min="20"
                max="60"
                value={perimetroCm}
                onChange={(e) => setPerimetroCm(e.target.value)}
                placeholder="Opcional (cm)"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="min-h-[42px] flex-1 cursor-pointer rounded-lg bg-[var(--color-rose-accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-rose-hover)]"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setGrowthFormOpen(false)}
                className="min-h-[42px] cursor-pointer rounded-lg border border-[var(--color-line-strong)] px-3 text-xs font-medium text-[var(--color-ink-soft)]"
              >
                Fechar
              </button>
            </div>
          </form>
        )}

        {/* First Times Milestones */}
        <div className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[var(--color-ink)] md:text-3xl">
                Primeiras vezes
              </h3>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)] tabular-nums">
                {completedCount} de {milestones.length} conquistas registadas
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setMsFormOpen((v) => !v)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-rose-accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo marco
              </button>
            )}
          </div>

          {msFormOpen && isAdmin && (
            <form
              onSubmit={(e) => void handleSubmitMilestone(e)}
              className="animate-soft-in mt-4 grid gap-3 rounded-2xl border border-[var(--color-line-strong)] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <input
                type="text"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="Ex.: Primeira gargalhada"
                required
                className="min-h-[42px] rounded-lg border border-[var(--color-line-strong)] px-3 text-sm"
              />
              <input
                type="text"
                value={msDesc}
                onChange={(e) => setMsDesc(e.target.value)}
                placeholder="Nota carinhosa"
                className="min-h-[42px] rounded-lg border border-[var(--color-line-strong)] px-3 text-sm"
              />
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className="min-h-[42px] rounded-lg border border-[var(--color-line-strong)] px-3 text-sm tabular-nums"
              />
              <div className="flex gap-2">
                <select
                  value={msPhotoId}
                  onChange={(e) => setMsPhotoId(e.target.value)}
                  className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-[var(--color-line-strong)] bg-white px-2 text-xs"
                >
                  <option value="">Sem foto associada</option>
                  {photos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.data} · {p.legenda.slice(0, 28)}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="min-h-[42px] shrink-0 cursor-pointer rounded-lg bg-[var(--color-rose-accent)] px-4 text-xs font-semibold text-white"
                >
                  Guardar
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {milestones.map((ms) => {
              const linkedPhoto = ms.fotoId ? photoMap.get(ms.fotoId) : null;
              const thumb = linkedPhoto?.posterUrl || linkedPhoto?.remoteUrl || linkedPhoto?.localDataUrl || '';
              return (
                <article
                  key={ms.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                    ms.concluido
                      ? 'border-[var(--color-line-strong)] bg-[#fff2f7]'
                      : 'border-dashed border-[var(--color-line-strong)] bg-[#fff2f7]/55'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      disabled={!isAdmin}
                      onClick={() =>
                        void onSaveMilestone({
                          ...ms,
                          concluido: !ms.concluido,
                          data: !ms.concluido && !ms.data ? getTodayIso() : ms.data,
                        })
                      }
                      aria-label={ms.concluido ? 'Marcar como pendente' : 'Marcar como conquistado'}
                      className={`mt-0.5 shrink-0 ${isAdmin ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      {ms.concluido ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--color-rose-accent)]" />
                      ) : (
                        <Circle className="h-5 w-5 text-[var(--color-line-strong)]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
                        {ms.titulo}
                      </h4>
                      {ms.data && (
                        <p className="text-[11px] font-medium text-[var(--color-rose-accent)] tabular-nums">
                          {formatarDataCurta(ms.data)}
                        </p>
                      )}
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                        {ms.descricao}
                      </p>
                    </div>
                    {isAdmin && !ms.id.startsWith('marco-chegada') && (
                      <button
                        type="button"
                        onClick={() => void onDeleteMilestone(ms.id)}
                        aria-label="Remover marco"
                        className="cursor-pointer rounded p-1 text-[var(--color-ink-muted)] hover:text-[#a11b44]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {linkedPhoto && thumb && (
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(linkedPhoto.id)}
                      className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-line)] bg-white p-1.5 text-left transition hover:border-[var(--color-rose-accent)]"
                    >
                      <img
                        src={thumb}
                        alt={linkedPhoto.legenda}
                        className="h-11 w-11 shrink-0 rounded-lg object-cover object-top"
                      />
                      <span className="line-clamp-1 text-xs font-medium text-[var(--color-ink)]">
                        Ver memória →
                      </span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
