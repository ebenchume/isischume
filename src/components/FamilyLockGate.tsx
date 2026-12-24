import { Lock } from 'lucide-react';
import { useState } from 'react';
import type { FamilyLockState } from '../types/album';
import { BotanicalOrnament } from './BotanicalOrnament';

interface FamilyLockGateProps {
  lock: FamilyLockState;
  onUnlock: (codigo: string) => Promise<{ ok: boolean; error?: string }>;
}

export function FamilyLockGate({ lock, onUnlock }: FamilyLockGateProps) {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!codigo.trim()) return;
    setLoading(true);
    setError('');
    const result = await onUnlock(codigo.trim());
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Código incorreto.');
    }
  }

  return (
    <div className="bg-keepsake flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-[var(--color-line-strong)] bg-[#fff2f7] p-7 text-center shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-line-strong)] bg-[var(--color-paper-soft)] text-[var(--color-rose-accent)]">
          <Lock className="h-6 w-6" />
        </div>
        <BotanicalOrnament variant="sprig" className="mx-auto mt-2 h-10 w-10 text-[var(--color-rose-accent)]/60" />
        <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#b0185a]">
          Álbum privado da família
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">
          Introduza o código de acesso partilhado pelos pais para ver as fotografias e memórias da Isis Chume.
        </p>
        {lock.dica && (
          <p className="mt-2 text-[11px] text-[var(--color-ink-muted)]">
            Dica: <em>{lock.dica}</em>
          </p>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3">
          <input
            type="password"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Código da família"
            autoFocus
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-line-strong)] bg-white px-4 text-center text-sm tracking-widest text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
          />
          {error && <p className="text-xs font-medium text-[#a11b44]">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--color-rose-hover)] disabled:opacity-60"
          >
            {loading ? 'A verificar…' : 'Entrar no álbum'}
          </button>
        </form>
      </div>
    </div>
  );
}
