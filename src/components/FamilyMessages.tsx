import { MessageCircleHeart, Send, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { FamilyMessage } from '../types/album';
import { formatarDataRelativa, getFirstYearMonths, getMonthLabel } from '../utils/dates';
import { BotanicalOrnament } from './BotanicalOrnament';

interface FamilyMessagesProps {
  messages: FamilyMessage[];
  isAdmin: boolean;
  onAddMessage: (msg: { autor: string; parentesco: string; mensagem: string; mesDedicado: number | null }) => Promise<void>;
  onDeleteMessage: (id: string) => Promise<void>;
}

const PARENTESCOS = [
  'Mamã',
  'Papá',
  'Avó materna',
  'Avô materno',
  'Avó paterna',
  'Avô paterno',
  'Tia',
  'Tio',
  'Madrinha',
  'Padrinho',
  'Irmão / Irmã',
  'Primo / Prima',
  'Amigo / Amiga da família',
];

export function FamilyMessages({ messages, isAdmin, onAddMessage, onDeleteMessage }: FamilyMessagesProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [autor, setAutor] = useState('');
  const [parentesco, setParentesco] = useState('Avó materna');
  const [mesDedicado, setMesDedicado] = useState<string>('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const months = getFirstYearMonths();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    const autorClean = autor.trim();
    const msgClean = mensagem.trim();
    if (autorClean.length < 2) {
      setErro('Por favor, escreva o seu nome.');
      return;
    }
    if (msgClean.length < 5) {
      setErro('Escreva uma mensagem carinhosa para a Isis.');
      return;
    }
    setSaving(true);
    try {
      await onAddMessage({
        autor: autorClean,
        parentesco,
        mensagem: msgClean,
        mesDedicado: mesDedicado === '' ? null : Number(mesDedicado),
      });
      setAutor('');
      setMensagem('');
      setMesDedicado('');
      setFormOpen(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível guardar a mensagem.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      id="mensagens"
      className="border-t border-[var(--color-line)] bg-[var(--color-paper-soft)]/55"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <div className="flex flex-col gap-4 border-b border-[var(--color-line)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              02 · Mural de carinho
            </p>
            <h2 className="font-editorial mt-1.5 text-3xl font-semibold text-[var(--color-ink)] md:text-4xl">
              Mensagens de familiares
            </h2>
            <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-soft)]">
              Palavras, votos e bênçãos escritas por quem ama a Isis — para ela ler com calma quando crescer.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFormOpen((v) => !v)}
            className="inline-flex min-h-[42px] w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)]"
          >
            {formOpen ? <X className="h-4 w-4" /> : <MessageCircleHeart className="h-4 w-4" />}
            {formOpen ? 'Fechar formulário' : 'Escrever mensagem'}
          </button>
        </div>

        {/* Inline Composer */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="animate-soft-in mt-6 rounded-2xl border border-[var(--color-line-strong)] bg-white p-5 md:p-7"
          >
            <h3 className="font-editorial text-2xl font-semibold text-[var(--color-ink)]">
              Deixe uma carta para a Isis
            </h3>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              A sua mensagem ficará guardada neste álbum para o futuro.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label htmlFor="msg-autor" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  O seu nome
                </label>
                <input
                  id="msg-autor"
                  type="text"
                  maxLength={80}
                  value={autor}
                  onChange={(e) => setAutor(e.target.value)}
                  placeholder="Ex.: Helena Chume"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="msg-parentesco" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  Parentesco
                </label>
                <select
                  id="msg-parentesco"
                  value={parentesco}
                  onChange={(e) => setParentesco(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
                >
                  {PARENTESCOS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="msg-mes" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  Capítulo (opcional)
                </label>
                <select
                  id="msg-mes"
                  value={mesDedicado}
                  onChange={(e) => setMesDedicado(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
                >
                  <option value="">Para o futuro</option>
                  {months.map((m) => (
                    <option key={m.index} value={String(m.index)}>
                      {m.titulo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="msg-texto" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                Mensagem
              </label>
              <textarea
                id="msg-texto"
                rows={4}
                maxLength={1200}
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Escreva aqui o que deseja que a Isis saiba sobre este momento e sobre o quanto é amada..."
                className="mt-1.5 w-full rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] p-3.5 text-sm leading-relaxed text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
                required
              />
              <p className="mt-1 text-right text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                {mensagem.length} / 1200
              </p>
            </div>

            {erro && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#9f2b40]">
                {erro}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-h-[42px] cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-soft)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {saving ? 'A guardar...' : 'Guardar mensagem'}
              </button>
            </div>
          </form>
        )}

        {/* Messages Grid */}
        {messages.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-line-strong)] bg-white/70 px-6 py-12 text-center">
            <BotanicalOrnament variant="sprig" className="h-16 w-16 text-[var(--color-rose-accent)]/60" />
            <h3 className="font-editorial mt-3 text-2xl text-[var(--color-ink)]">
              Seja o primeiro familiar a escrever
            </h3>
            <p className="mt-1.5 max-w-[44ch] text-sm text-[var(--color-ink-soft)]">
              Avós, tios, padrinhos e amigos podem deixar aqui uma recordação escrita que ficará para sempre no primeiro ano da Isis.
            </p>
            {!formOpen && (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-rose-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-rose-accent)] transition-colors hover:bg-[var(--color-rose-tint)]/60"
              >
                Escrever primeira mensagem
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {messages.map((msg) => (
              <article
                key={msg.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--color-line)] bg-white p-6"
              >
                <div>
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    <span>{msg.parentesco}</span>
                    {msg.mesDedicado !== null && msg.mesDedicado !== undefined && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{getMonthLabel(msg.mesDedicado)}</span>
                      </>
                    )}
                  </p>
                  <blockquote className="font-editorial mt-3 whitespace-pre-wrap text-[22px] leading-snug text-[var(--color-ink)] italic">
                    “{msg.mensagem}”
                  </blockquote>
                </div>

                <div className="mt-6 flex items-end justify-between border-t border-[var(--color-line)] pt-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink)]">{msg.autor}</p>
                    <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                      {formatarDataRelativa(msg.criadoEm)}
                    </p>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      {confirmDeleteId === msg.id ? (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteMessage(msg.id);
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
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(msg.id)}
                          aria-label={`Remover mensagem de ${msg.autor}`}
                          className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-soft)] hover:text-[#9f2b40]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
