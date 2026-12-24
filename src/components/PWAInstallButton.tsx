import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'footer';
}

export function PWAInstallButton({ variant = 'hero' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, platform, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  // Hide when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  }

  return (
    <>
      {variant === 'hero' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line-strong)] bg-[#fff2f7]/90 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-rose-accent)] hover:bg-white hover:text-[var(--color-rose-accent)]"
        >
          <Download className="h-4 w-4 text-[var(--color-rose-accent)]" />
          Instalar app
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[var(--color-rose-accent)] hover:underline"
        >
          <Download className="h-3.5 w-3.5" />
          Instalar app
        </button>
      )}

      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#420722]/60 p-4 backdrop-blur-xs"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="animate-soft-in w-full max-w-md rounded-2xl border border-[var(--color-line-strong)] bg-[#fff3f8] p-6 text-[var(--color-ink)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium tracking-[0.12em] text-[var(--color-rose-accent)] uppercase">
                  Android · Windows · iOS
                </p>
                <h3
                  id="pwa-guide-title"
                  className="font-editorial mt-1 text-2xl font-semibold text-[var(--color-ink)]"
                >
                  Instalar o Álbum da Isis
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Fechar instruções de instalação"
                className="flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-full text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">
              Guarde o álbum como uma aplicação no seu ecrã inicial ou computador, com ícone próprio e acesso rápido mesmo offline.
            </p>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--color-ink-soft)]">
              <div
                className={`rounded-xl border p-3.5 ${
                  platform === 'android'
                    ? 'border-[var(--color-rose-accent)] bg-white'
                    : 'border-[var(--color-line)] bg-white/75'
                }`}
              >
                <p className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                  <Smartphone className="h-4 w-4 text-[var(--color-rose-accent)]" />
                  Android (Chrome)
                </p>
                <p className="mt-1">
                  Toque no menu <strong>⋮</strong> no canto superior direito e escolha{' '}
                  <strong>Adicionar ao ecrã inicial</strong> ou <strong>Instalar app</strong>.
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${
                  platform === 'ios'
                    ? 'border-[var(--color-rose-accent)] bg-white'
                    : 'border-[var(--color-line)] bg-white/75'
                }`}
              >
                <p className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                  <Smartphone className="h-4 w-4 text-[var(--color-rose-accent)]" />
                  iPhone / iPad (Safari)
                </p>
                <p className="mt-1">
                  Toque no botão <strong>Partilhar</strong> na barra do Safari, deslize para baixo e selecione{' '}
                  <strong>Adicionar ao Ecrã Principal</strong>.
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${
                  platform === 'windows'
                    ? 'border-[var(--color-rose-accent)] bg-white'
                    : 'border-[var(--color-line)] bg-white/75'
                }`}
              >
                <p className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                  <Monitor className="h-4 w-4 text-[var(--color-rose-accent)]" />
                  Windows (Edge ou Chrome)
                </p>
                <p className="mt-1">
                  Clique no ícone de <strong>instalar</strong> na barra de endereço (ou no menu do navegador →{' '}
                  <strong>Aplicações</strong> → <strong>Instalar Álbum da Isis</strong>).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="mt-5 min-h-[42px] w-full cursor-pointer rounded-lg bg-[var(--color-rose-accent)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--color-rose-hover)]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
