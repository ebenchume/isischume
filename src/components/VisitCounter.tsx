import { Eye } from 'lucide-react';
import { useEffect, useState } from 'react';

interface VisitStats {
  total: number;
  today: number;
  source: 'server' | 'local';
}

const SESSION_FLAG = 'isis_visit_counted_session_v1';
const LS_VISITS_KEY = 'isis_visits_local_v1';

function readLocalVisits(): { total: number; byDate: Record<string, number> } {
  try {
    const raw = localStorage.getItem(LS_VISITS_KEY);
    if (!raw) return { total: 0, byDate: {} };
    const parsed = JSON.parse(raw) as { total?: number; byDate?: Record<string, number> };
    return {
      total: typeof parsed.total === 'number' && Number.isFinite(parsed.total) ? Math.max(0, Math.floor(parsed.total)) : 0,
      byDate: parsed.byDate && typeof parsed.byDate === 'object' ? parsed.byDate : {},
    };
  } catch {
    return { total: 0, byDate: {} };
  }
}

function recordLocalVisit(shouldIncrement: boolean): VisitStats {
  const todayKey = new Date().toISOString().slice(0, 10);
  const store = readLocalVisits();
  if (shouldIncrement) {
    store.total += 1;
    store.byDate[todayKey] = (store.byDate[todayKey] ?? 0) + 1;
    try {
      localStorage.setItem(LS_VISITS_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota warnings
    }
  }
  return {
    total: store.total,
    today: store.byDate[todayKey] ?? 0,
    source: 'local',
  };
}

export function VisitCounter() {
  const [stats, setStats] = useState<VisitStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function syncVisit() {
      let alreadyCounted = false;
      try {
        alreadyCounted = sessionStorage.getItem(SESSION_FLAG) === '1';
      } catch {
        alreadyCounted = false;
      }

      try {
        const res = await fetch('/api/visits', {
          method: alreadyCounted ? 'GET' : 'POST',
          headers: alreadyCounted ? undefined : { 'Content-Type': 'application/json' },
        });
        if (!res.ok) throw new Error('Visit API unavailable');
        const data = (await res.json()) as { total?: number; today?: number };
        if (typeof data.total !== 'number') throw new Error('Invalid visit response');
        if (!alreadyCounted) {
          try {
            sessionStorage.setItem(SESSION_FLAG, '1');
          } catch {
            // Ignore
          }
        }
        if (!cancelled) {
          setStats({
            total: data.total,
            today: typeof data.today === 'number' ? data.today : 0,
            source: 'server',
          });
        }
      } catch {
        if (!alreadyCounted) {
          try {
            sessionStorage.setItem(SESSION_FLAG, '1');
          } catch {
            // Ignore
          }
        }
        if (!cancelled) {
          setStats(recordLocalVisit(!alreadyCounted));
        }
      }
    }

    void syncVisit();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) {
    return null;
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-ink-soft)] tabular-nums"
      title={
        stats.source === 'server'
          ? 'Total de visitas registadas neste álbum'
          : 'Visitas registadas neste navegador'
      }
    >
      <Eye className="h-3.5 w-3.5 text-[var(--color-rose-accent)]" aria-hidden="true" />
      <span>
        {stats.total.toLocaleString('pt-PT')} {stats.total === 1 ? 'visita' : 'visitas'}
      </span>
      {stats.today > 0 && (
        <>
          <span aria-hidden="true">·</span>
          <span>Hoje: {stats.today.toLocaleString('pt-PT')}</span>
        </>
      )}
    </span>
  );
}
