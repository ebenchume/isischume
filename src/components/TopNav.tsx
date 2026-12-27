import { Bell, BookOpen, CalendarHeart, Home, MessageCircleHeart } from 'lucide-react';
import type { NavSection } from '../types/album';

interface TopNavProps {
  activeSection: NavSection;
  isAdmin: boolean;
  hasPendingReminder: boolean;
  onNavigate: (section: NavSection) => void;
  onOpenAdmin: () => void;
  onOpenReminders: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'meses', label: 'Meses' },
  { id: 'jornada', label: 'Jornada' },
  { id: 'mensagens', label: 'Mensagens' },
  { id: 'diario', label: 'Diário' },
];

export function TopNav({
  activeSection,
  isAdmin,
  hasPendingReminder,
  onNavigate,
  onOpenAdmin,
  onOpenReminders,
}: TopNavProps) {
  return (
    <>
      {/* Desktop Top Bar: Strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-line)] bg-[var(--color-paper)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-4 px-4 md:h-16 md:gap-8 md:px-8">
          {/* Zone 1: Single-line display wordmark */}
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('inicio');
            }}
            className="font-editorial shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-[var(--color-ink)] transition-colors hover:text-[var(--color-rose-accent)] md:text-2xl"
          >
            Isis Chume
          </a>

          {/* Zone 2: 4 clean single-line text nav links (desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-7 text-sm font-medium text-[var(--color-ink-soft)] md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`shrink-0 whitespace-nowrap border-b py-1 transition-colors ${
                    active
                      ? 'border-[var(--color-rose-accent)] text-[var(--color-ink)]'
                      : 'border-transparent hover:border-[var(--color-line-strong)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[var(--color-rose-accent)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 md:px-4 md:py-2 md:text-sm"
            >
              {isAdmin ? 'Painel Admin' : 'Entrar'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Thumb-zone ergonomic, compact height for <=15% sticky cap) */}
      <nav
        aria-label="Navegação móvel"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[var(--color-line)] bg-[var(--color-paper)]/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="mx-auto grid h-14 max-w-md grid-cols-5 items-center">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              activeSection === 'inicio'
                ? 'text-[var(--color-rose-accent)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Home className="h-[19px] w-[19px]" strokeWidth={activeSection === 'inicio' ? 2.1 : 1.7} />
            <span className="text-[10px] font-medium whitespace-nowrap">Início</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('meses')}
            className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              activeSection === 'meses'
                ? 'text-[var(--color-rose-accent)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <CalendarHeart className="h-[19px] w-[19px]" strokeWidth={activeSection === 'meses' ? 2.1 : 1.7} />
            <span className="text-[10px] font-medium whitespace-nowrap">Meses</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mensagens')}
            className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              activeSection === 'mensagens'
                ? 'text-[var(--color-rose-accent)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <MessageCircleHeart
              className="h-[19px] w-[19px]"
              strokeWidth={activeSection === 'mensagens' ? 2.1 : 1.7}
            />
            <span className="text-[10px] font-medium whitespace-nowrap">Mensagens</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('diario')}
            className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              activeSection === 'diario'
                ? 'text-[var(--color-rose-accent)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <BookOpen className="h-[19px] w-[19px]" strokeWidth={activeSection === 'diario' ? 2.1 : 1.7} />
            <span className="text-[10px] font-medium whitespace-nowrap">Diário</span>
          </button>

          <button
            type="button"
            onClick={onOpenReminders}
            className={`relative flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              hasPendingReminder
                ? 'text-[var(--color-rose-accent)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Bell className="h-[19px] w-[19px]" strokeWidth={hasPendingReminder ? 2.1 : 1.7} />
            <span className="text-[10px] font-medium whitespace-nowrap">
              {hasPendingReminder ? 'Lembrar' : 'Avisos'}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
