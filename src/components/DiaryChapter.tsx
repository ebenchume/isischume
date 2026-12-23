import { BookOpen, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { BirthDetails, DiaryCategory, DiaryEntry } from '../types/album';
import { calcularIdade, formatarDataExtenso, getTodayIso } from '../utils/dates';
import { BotanicalOrnament } from './BotanicalOrnament';

interface DiaryChapterProps {
  entries: DiaryEntry[];
  birthDetails: BirthDetails;
  isAdmin: boolean;
  onSaveEntry: (entry: Omit<DiaryEntry, 'id' | 'criadoEm'>, existingId?: string) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onSaveBirthDetails: (details: BirthDetails) => void;
  onRequestAdminLogin: () => void;
}

const CATEGORIES: DiaryCategory[] = [
  'Primeira vez',
  'Momento especial',
  'Nota dos pais',
  'Saúde e crescimento',
  'Rotina e sono',
];

export function DiaryChapter({
  entries,
  birthDetails,
  isAdmin,
  onSaveEntry,
  onDeleteEntry,
  onSaveBirthDetails,
  onRequestAdminLogin,
}: DiaryChapterProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [data, setData] = useState(getTodayIso());
  const [categoria, setCategoria] = useState<DiaryCategory>('Primeira vez');
  const [pesoKg, setPesoKg] = useState('');
  const [alturaCm, setAlturaCm] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [erro, setErro] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('Todas');

  const [editingBirth, setEditingBirth] = useState(false);
  const [birthDraft, setBirthDraft] = useState<BirthDetails>(birthDetails);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleEntries =
    filterCat === 'Todas' ? entries : entries.filter((item) => item.categoria === filterCat);

  function openNewEntry() {
    setEditingId(null);
    setTitulo('');
    setData(getTodayIso());
    setCategoria('Primeira vez');
    setPesoKg('');
    setAlturaCm('');
    setConteudo('');
    setErro('');
    setEditorOpen(true);
  }

  function openEditEntry(entry: DiaryEntry) {
    setEditingId(entry.id);
    setTitulo(entry.titulo);
    setData(entry.data);
    setCategoria(entry.categoria);
    setPesoKg(entry.pesoKg ?? '');
    setAlturaCm(entry.alturaCm ?? '');
    setConteudo(entry.conteudo);
    setErro('');
    setEditorOpen(true);
  }

  async function handleSaveEntry(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    if (!titulo.trim()) {
      setErro('Dê um título a esta página do diário.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      setErro('Escolha uma data válida.');
      return;
    }
    if (conteudo.trim().length < 5) {
      setErro('Escreva a anotação deste dia.');
      return;
    }
    setSaving(true);
    try {
      await onSaveEntry(
        {
          titulo: titulo.trim(),
          data,
          categoria,
          conteudo: conteudo.trim(),
          pesoKg: pesoKg.trim() || undefined,
          alturaCm: alturaCm.trim() || undefined,
        },
        editingId ?? undefined
      );
      setEditorOpen(false);
      setEditingId(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível guardar a anotação.');
    } finally {
      setSaving(false);
    }
  }

  function handleSaveBirth(e: React.FormEvent) {
    e.preventDefault();
    onSaveBirthDetails({
      ...birthDraft,
      dataNascimento: birthDetails.dataNascimento,
      nomeCompleto: birthDraft.nomeCompleto.trim() || 'Isis Eben Chume',
    });
    setEditingBirth(false);
  }

  return (
    <section id="diario" className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
      {/* Chapter Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--color-line)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            03 · Caderno dos pais
          </p>
          <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-[var(--color-ink)] md:text-4xl">
            Diário de bordo
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-soft)]">
            Um capítulo reservado às descobertas, medidas, primeiras vezes e reflexões silenciosas deste primeiro ano.
          </p>
        </div>

        <button
          type="button"
          onClick={isAdmin ? openNewEntry : onRequestAdminLogin}
          className="inline-flex min-h-[42px] w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)]"
        >
          <Plus className="h-4 w-4" />
          {isAdmin ? 'Nova anotação' : 'Entrar para escrever'}
        </button>
      </div>

      {/* Birth Details Sheet */}
      <div className="mt-8 rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper-soft)]/60 p-5 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Folha de abertura</p>
            <h3 className="font-editorial mt-1 text-2xl font-semibold text-[var(--color-ink)]">
              O dia em que a Isis chegou
            </h3>
          </div>
          {isAdmin && !editingBirth && (
            <button
              type="button"
              onClick={() => {
                setBirthDraft(birthDetails);
                setEditingBirth(true);
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper)]"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Editar ficha
            </button>
          )}
        </div>

        {editingBirth ? (
          <form onSubmit={handleSaveBirth} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[var(--color-ink-soft)]">Hora</label>
              <input
                type="text"
                placeholder="Ex.: 08:42"
                value={birthDraft.horaNascimento}
                onChange={(e) => setBirthDraft((p) => ({ ...p, horaNascimento: e.target.value }))}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-ink-soft)]">Peso ao nascer</label>
              <input
                type="text"
                placeholder="Ex.: 3,250 kg"
                value={birthDraft.pesoNascimento}
                onChange={(e) => setBirthDraft((p) => ({ ...p, pesoNascimento: e.target.value }))}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-ink-soft)]">Comprimento</label>
              <input
                type="text"
                placeholder="Ex.: 49 cm"
                value={birthDraft.alturaNascimento}
                onChange={(e) => setBirthDraft((p) => ({ ...p, alturaNascimento: e.target.value }))}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-ink-soft)]">Local</label>
              <input
                type="text"
                placeholder="Cidade / maternidade"
                value={birthDraft.localNascimento}
                onChange={(e) => setBirthDraft((p) => ({ ...p, localNascimento: e.target.value }))}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-medium text-[var(--color-ink-soft)]">Dedicatória de abertura</label>
              <textarea
                rows={2}
                maxLength={320}
                value={birthDraft.mensagemBoasVindas}
                onChange={(e) => setBirthDraft((p) => ({ ...p, mensagemBoasVindas: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[var(--color-line-strong)] bg-white p-3 text-sm text-[var(--color-ink)]"
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-rose-accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
              >
                <Save className="h-3.5 w-3.5" />
                Guardar ficha
              </button>
              <button
                type="button"
                onClick={() => setEditingBirth(false)}
                className="min-h-[40px] cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-[var(--color-ink-soft)] hover:bg-white"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-y-4 border-t border-[var(--color-line)] pt-4 md:grid-cols-4 md:gap-x-6">
            <div>
              <p className="text-xs text-[var(--color-ink-muted)]">Data e hora</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                25/04/2026{birthDetails.horaNascimento ? ` · ${birthDetails.horaNascimento}` : ''}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-ink-muted)]">Peso ao nascer</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                {birthDetails.pesoNascimento || 'Por preencher'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-ink-muted)]">Comprimento</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                {birthDetails.alturaNascimento || 'Por preencher'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-ink-muted)]">Local</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--color-ink)]">
                {birthDetails.localNascimento || 'Por preencher'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Category Filter */}
      {entries.length > 0 && (
        <div className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2" role="tablist" aria-label="Filtrar anotações">
          {['Todas', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filterCat === cat}
              onClick={() => setFilterCat(cat)}
              className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filterCat === cat
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-soft)] hover:bg-[var(--color-rose-tint)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Diary Entry Composer (Admin) */}
      {editorOpen && isAdmin && (
        <form
          onSubmit={handleSaveEntry}
          className="animate-soft-in mt-6 rounded-2xl border border-[var(--color-line-strong)] bg-white p-5 md:p-7"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-2xl font-semibold text-[var(--color-ink)]">
              {editingId ? 'Editar página do diário' : 'Nova página do diário'}
            </h3>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label="Fechar editor"
              className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-soft)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="diary-title" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                Título
              </label>
              <input
                id="diary-title"
                type="text"
                maxLength={100}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: O primeiro sorriso espontâneo"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3.5 text-sm text-[var(--color-ink)]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="diary-date" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  Data
                </label>
                <input
                  id="diary-date"
                  type="date"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] tabular-nums"
                  required
                />
              </div>

              <div>
                <label htmlFor="diary-cat" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  Categoria
                </label>
                <select
                  id="diary-cat"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as DiaryCategory)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-2.5 text-sm text-[var(--color-ink)]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:max-w-sm">
            <div>
              <label htmlFor="diary-peso" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                Peso (kg, opcional)
              </label>
              <input
                id="diary-peso"
                type="text"
                maxLength={15}
                value={pesoKg}
                onChange={(e) => setPesoKg(e.target.value)}
                placeholder="Ex.: 7,4"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="diary-altura" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                Altura (cm, opcional)
              </label>
              <input
                id="diary-altura"
                type="text"
                maxLength={15}
                value={alturaCm}
                onChange={(e) => setAlturaCm(e.target.value)}
                placeholder="Ex.: 68"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="diary-body" className="block text-xs font-medium text-[var(--color-ink-soft)]">
              Anotação
            </label>
            <textarea
              id="diary-body"
              rows={5}
              maxLength={2500}
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              placeholder="Conte com calma os detalhes deste momento..."
              className="diary-sheet mt-1.5 w-full rounded-lg border border-[var(--color-line-strong)] px-4 py-3 text-[15px] leading-[32px] text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
              required
            />
          </div>

          {erro && (
            <p role="alert" className="mt-2 text-xs font-medium text-[#9f2b40]">
              {erro}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[42px] cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-soft)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--color-rose-hover)] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'A guardar...' : editingId ? 'Atualizar página' : 'Guardar página'}
            </button>
          </div>
        </form>
      )}

      {/* Diary Pages */}
      {visibleEntries.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-line-strong)] bg-white px-6 py-12 text-center">
          <BotanicalOrnament variant="crescent" className="h-16 w-16 text-[var(--color-rose-accent)]/60" />
          <h3 className="font-editorial mt-3 text-2xl text-[var(--color-ink)]">
            {entries.length === 0
              ? 'O diário de bordo está pronto para a primeira página'
              : 'Nenhuma anotação nesta categoria'}
          </h3>
          <p className="mt-1.5 max-w-[46ch] text-sm text-[var(--color-ink-soft)]">
            Registe cada conquista, soneca, consulta ou pequena história do dia a dia da Isis.
          </p>
          {entries.length === 0 && isAdmin && !editorOpen && (
            <button
              type="button"
              onClick={openNewEntry}
              className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-rose-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-rose-accent)] hover:bg-[var(--color-rose-tint)]/60"
            >
              <BookOpen className="h-4 w-4" />
              Escrever primeira página
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {visibleEntries.map((entry) => {
            const idade = calcularIdade(entry.data);
            return (
              <article
                key={entry.id}
                className="diary-sheet overflow-hidden rounded-2xl border border-[var(--color-line)] p-6 md:p-8"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                      <span>{formatarDataExtenso(entry.data)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{idade.texto}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{entry.categoria}</span>
                    </p>
                    <h3 className="font-editorial mt-1.5 text-2xl font-semibold text-[var(--color-ink)] md:text-3xl">
                      {entry.titulo}
                    </h3>
                  </div>

                  {isAdmin && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditEntry(entry)}
                        aria-label={`Editar ${entry.titulo}`}
                        className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-soft)] hover:text-[var(--color-ink)]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {confirmDeleteId === entry.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteEntry(entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="cursor-pointer rounded px-2 py-1 text-xs font-semibold text-[#9f2b40] hover:bg-[#fcecef]"
                          >
                            Apagar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded px-2 py-1 text-xs text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-soft)]"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          aria-label={`Apagar ${entry.titulo}`}
                          className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-soft)] hover:text-[#9f2b40]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <p className="mt-4 max-w-[70ch] whitespace-pre-wrap text-[15px] leading-[32px] text-[var(--color-ink-soft)]">
                  {entry.conteudo}
                </p>

                {(entry.pesoKg || entry.alturaCm) && (
                  <p className="mt-4 border-t border-[var(--color-line)] pt-3 text-xs text-[var(--color-ink-muted)] tabular-nums">
                    {entry.pesoKg && <span>Peso: {entry.pesoKg} kg</span>}
                    {entry.pesoKg && entry.alturaCm && <span aria-hidden="true"> · </span>}
                    {entry.alturaCm && <span>Altura: {entry.alturaCm} cm</span>}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
