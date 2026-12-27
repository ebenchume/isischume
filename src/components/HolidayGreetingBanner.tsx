import { Gift, X } from 'lucide-react';
import { useState } from 'react';

interface HolidayGreetingBannerProps {
  childName?: string;
}

export function HolidayGreetingBanner({ childName = 'Isis Chume' }: HolidayGreetingBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <section
      aria-label="Mensagem de Feliz Natal e Próspero 2027"
      className="relative overflow-hidden border-b border-[#f7bdd4]/40 bg-gradient-to-r from-[#b81b5a] via-[#d6286e] to-[#b31c5a] text-white"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 md:px-8 md:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/14 text-[#ffe4ad] sm:flex"
          >
            <Gift className="h-4 w-4" />
          </span>
          <div className="min-w-0 text-left">
            <p className="font-editorial text-lg leading-tight font-semibold text-white sm:text-xl">
              Feliz Natal e Próspero 2027!
              <span className="ml-2 hidden font-sans text-xs font-normal text-pink-50/90 md:inline">
                Primeiro Natal da {childName} · Que o novo ano traga paz, saúde e alegria a toda a família.
              </span>
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-pink-50/95 md:hidden">
              Primeiro Natal da {childName} · Paz, saúde e alegria em 2027.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar mensagem de Boas Festas"
          className="flex min-h-[34px] min-w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-pink-100/90 transition hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
