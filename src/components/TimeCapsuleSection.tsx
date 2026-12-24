import { Lock, MailOpen, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { TimeCapsuleLetter } from '../types/album';
import { formatarDataExtenso, getTodayIso } from '../utils/dates';
import { createId } from '../utils/media';

interface TimeCapsuleSectionProps {
  capsules: TimeCapsuleLetter[];
  isAdmin: boolean;
  onSaveCapsule: (letter: Omit<TimeCapsuleLetter, 'bloqueada'>) => Promise<void>;
  onDeleteCapsule: (id: string) => Promise<void>;
}

const PRESET_DATES = [
  { label: '1.º Aniversário (25/04/2027)', value: '2027-04-25' },
  { label: '5.º Aniversário (25/04/2031)', value: '2031-04-25' },
  { label: '18 anos (25/04/2044)', value: '2044-04-25' },
];

function daysUntil(iso: string): number {
  const today = new Date(`${getTodayIso()}T00:00:00`).getTime();
  const target = new Date(`${iso}T00:00:00`).getTime();
  return Math.max(0, Math.ceil((target - today) / 86_400_000));
}

export function TimeCapsuleSection({
  capsules,
  isAdmin,
  onSaveCapsule,
  onDeleteCapsule,
}: TimeCapsuleSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [autor, setAutor] = useState('');
  const [parentesco, setParentesco] = useState('Papá / Mamã');
  const [titulo, setTitulo] = useState('');
  const [abrirEmIso, setAbrirEmIso] = useState('2027-04-25');
  const [mensagem, setMensagem] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!autor.trim() || !titulo.trim() || !mensagem.trim() || !abrirEmIso) return;
    setSaving(true);
    try {
      await onSaveCapsule({
        id: createId('capsula'),
        autor: autor.trim(),
        parentesco: parentesco.trim() || 'Família',
        titulo: titulo.trim(),
        mensagem: mensagem.trim(),
        abrirEmIso,
        criadoEm: Date.now(),
      });
      setAutor('');
      setTitulo('');
      setMensagem('');
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="capsula" className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
      <div className="flex flex-col gap-4 border-b border-[var(--color-line)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Cartas para o futuro
          </p>
          <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-[var(--color-ink)] md:text-4xl">
            Cápsula do tempo
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-soft)]">
            Escreva uma carta secreta para a Isis Chume abrir no seu primeiro aniversário, aos 5 anos ou aos 18 anos. O conteúdo fica selado até à data escolhida.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen((v) => !v)}
          className="inline-flex min-h-[42px] w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-rose-hover)]"
        >
          <Plus className="h-4 w-4" />
          Selar uma carta
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="animate-soft-in mt-6 rounded-2xl border border-[var(--color-line-strong)] bg-[#fff2f7] p-5 md:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Seu nome</label>
              <input
                type="text"
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                placeholder="Ex.: Mamã / Avô Carlos"
                required
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Parentesco</label>
              <input
                type="text"
                value={parentesco}
                onChange={(e) => setParentesco(e.target.value)}
                placeholder="Ex.: Avô, Madrinha, Papá"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-ink-soft)]">Abrir em</label>
              <select
                value={abrirEmIso}
                onChange={(e) => setAbrirEmIso(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm"
              >
                {PRESET_DATES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-medium text-[var(--color-ink-soft)]">Título do envelope</label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Para a Isis quando fizer 18 anos"
              required
              className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm"
            />
          </div>

          <div className="mt-4">
            <label className="text-xs font-medium text-[var(--color-ink-soft)]">Sua carta</label>
            <textarea
              rows={4}
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              placeholder="Escreva com todo o coração. Esta mensagem ficará selada até à data escolhida."
              required
              className="mt-1 w-full rounded-lg border border-[var(--color-line-strong)] bg-white p-3 text-sm"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[40px] cursor-pointer rounded-lg border border-[var(--color-line-strong)] bg-white px-4 text-xs font-medium text-[var(--color-ink-soft)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-rose-hover)] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {saving ? 'A selar…' : 'Selar carta'}
            </button>
          </div>
        </form>
      )}

      {capsules.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[var(--color-line-strong)] bg-[#fff2f7]/60 px-6 py-10 text-center">
          <Lock className="mx-auto h-7 w-7 text-[var(--color-rose-accent)]/70" />
          <p className="font-editorial mt-2 text-2xl text-[var(--color-ink)]">
            Ainda não há cartas seladas
          </p>
          <p className="mx-auto mt-1 max-w-[46ch] text-xs text-[var(--color-ink-soft)]">
            Deixe a primeira carta para a Isis Chume descobrir no seu 1.º aniversário (25 de abril de 2027) ou quando crescer.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {capsules.map((cap) => {
            const locked = cap.bloqueada ?? cap.abrirEmIso > getTodayIso();
            const remaining = daysUntil(cap.abrirEmIso);
            return (
              <article
                key={cap.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--color-line-strong)] bg-[#fff2f7] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-rose-accent)]">
                      {locked ? <Lock className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                      <span className="tabular-nums">
                        {locked ? `Abre em ${remaining} dias` : 'Carta aberta'}
                      </span>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void onDeleteCapsule(cap.id)}
                        aria-label="Remover carta"
                        className="cursor-pointer rounded p-1 text-[var(--color-ink-muted)] hover:text-[#a11b44]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-editorial mt-2 text-2xl font-semibold text-[var(--color-ink)]">
                    {cap.titulo}
                  </h3>

                  {locked ? (
                    <p className="mt-3 rounded-xl border border-dashed border-[var(--color-line)] bg-white/70 p-3 text-xs italic text-[var(--color-ink-muted)]">
                      Envelope selado com carinho. Será revelado automaticamente em{' '}
                      <span className="font-semibold not-italic text-[var(--color-ink)]">
                        {formatarDataExtenso(cap.abrirEmIso)}
                      </span>
                      .
                    </p>
                  ) : (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink-soft)]">
                      {cap.mensagem}
                    </p>
                  )}
                </div>

                <p className="mt-4 border-t border-[var(--color-line)]/70 pt-3 text-xs text-[var(--color-ink-muted)]">
                  De <strong className="text-[var(--color-ink)]">{cap.autor}</strong> · {cap.parentesco}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
