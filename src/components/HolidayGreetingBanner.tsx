import { Sparkles, X } from 'lucide-react';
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
      {/* Subtle festive shimmer arcs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full bg-[#ffd98f]/15 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-[#ffd98f]/18 blur-2xl"
      />

      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-8 md:py-5">
        <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
          <div className="mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#ffe4ad]/50 bg-white/12 text-[#ffe4ad] sm:mb-0">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.14em] text-[#ffe4ad] uppercase">
              Primeiro Natal da {childName} · 2026
            </p>
            <p className="font-editorial mt-0.5 text-2xl leading-tight font-semibold text-white sm:text-[1.7rem]">
              Feliz Natal e Próspero 2027!
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-pink-50/95 sm:text-sm">
              Que esta época traga paz, saúde e alegria a toda a família, e que o novo ano seja repleto de luz e novas descobertas.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar mensagem de Boas Festas"
          className="absolute top-2.5 right-2.5 flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-full text-pink-100/85 transition hover:bg-white/15 hover:text-white sm:static sm:shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
