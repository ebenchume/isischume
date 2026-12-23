import { Bell, BellOff, CheckCircle2, ImagePlus, Send, X } from 'lucide-react';
import { useState } from 'react';
import type { ReminderSettings } from '../types/album';
import {
  calcularIdade,
  getMonthLabel,
  getNextMesversario,
  getTodayIso,
} from '../utils/dates';

interface RemindersModalProps {
  settings: ReminderSettings;
  currentMonthPhotoCount: number;
  isAdmin: boolean;
  onUpdateSettings: (next: ReminderSettings) => void;
  onOpenAddPhotos: () => void;
  onClose: () => void;
  onNotifyToast: (texto: string, tipo?: 'info' | 'sucesso' | 'erro') => void;
}

export function RemindersModal({
  settings,
  currentMonthPhotoCount,
  isAdmin,
  onUpdateSettings,
  onOpenAddPhotos,
  onClose,
  onNotifyToast,
}: RemindersModalProps) {
  const todayIso = getTodayIso();
  const idadeHoje = calcularIdade(todayIso);
  const currentMonthIdx = Math.max(-1, Math.min(12, idadeHoje.meses));
  const nextMes = getNextMesversario(todayIso);
  const [testing, setTesting] = useState(false);

  const monthLabel = getMonthLabel(currentMonthIdx);
  const isDismissed = settings.mesesDispensados.includes(currentMonthIdx);
  const supportsNotification = typeof window !== 'undefined' && 'Notification' in window;
  const permission = supportsNotification ? Notification.permission : 'unsupported';

  async function requestBrowserPermission() {
    if (!supportsNotification) {
      onNotifyToast('Este navegador não suporta notificações locais.', 'erro');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      onUpdateSettings({ ...settings, browserPermission: result, ativo: result === 'granted' ? true : settings.ativo });
      if (result === 'granted') {
        onNotifyToast('Notificações do navegador ativadas.', 'sucesso');
      } else if (result === 'denied') {
        onNotifyToast('As notificações estão bloqueadas nas definições do navegador.', 'erro');
      }
    } catch {
      onNotifyToast('Não foi possível pedir permissão para notificações.', 'erro');
    }
  }

  function sendTestNotification() {
    if (!supportsNotification || Notification.permission !== 'granted') {
      void requestBrowserPermission();
      return;
    }
    setTesting(true);
    try {
      const body =
        currentMonthPhotoCount === 0
          ? `O capítulo "${monthLabel}" da Isis ainda não tem fotos. Que tal registar este momento?`
          : `Lembrete ativo! Faltam ${nextMes.diasRestantes} dias para o próximo mesversário da Isis.`;
      new Notification('Álbum da Isis · Lembrete mensal', { body });
      onNotifyToast('Notificação de teste enviada.', 'sucesso');
    } catch {
      onNotifyToast('Não foi possível exibir a notificação neste dispositivo.', 'erro');
    } finally {
      window.setTimeout(() => setTesting(false), 600);
    }
  }

  function toggleDismissCurrentMonth() {
    const nextList = isDismissed
      ? settings.mesesDispensados.filter((m) => m !== currentMonthIdx)
      : [...settings.mesesDispensados, currentMonthIdx];
    onUpdateSettings({ ...settings, mesesDispensados: nextList });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lembretes e notificações mensais"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1c1116]/60 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 md:rounded-2xl md:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--color-line-strong)] md:hidden" />

        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-line)] pb-4">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">Notificações aos pais</p>
            <h2 className="font-editorial mt-0.5 text-3xl font-semibold text-[var(--color-ink)]">
              Lembretes mensais
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-soft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Current Month Status */}
        <div className="mt-5 rounded-xl border border-[var(--color-line)] bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                Capítulo atual · {monthLabel}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-ink)]">
                {currentMonthPhotoCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-sage)]">
                    <CheckCircle2 className="h-4 w-4" />
                    Atualizado com {currentMonthPhotoCount} {currentMonthPhotoCount === 1 ? 'registo' : 'registos'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-rose-accent)]">
                    <Bell className="h-4 w-4" />
                    Ainda sem fotografias neste mês
                  </span>
                )}
              </p>
              <p className="mt-1.5 text-xs text-[var(--color-ink-soft)] tabular-nums">
                Próximo mesversário: {nextMes.dataFormatada}
                {nextMes.ehHoje
                  ? ' (é hoje!)'
                  : ` (em ${nextMes.diasRestantes} ${nextMes.diasRestantes === 1 ? 'dia' : 'dias'})`}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {currentMonthPhotoCount === 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddPhotos();
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-rose-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                {isAdmin ? 'Adicionar fotos agora' : 'Entrar para adicionar'}
              </button>
            )}

            {currentMonthPhotoCount === 0 && (
              <button
                type="button"
                onClick={toggleDismissCurrentMonth}
                className="min-h-[40px] cursor-pointer rounded-lg border border-[var(--color-line-strong)] px-3 text-xs font-medium text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-soft)]"
              >
                {isDismissed ? 'Voltar a mostrar aviso no topo' : 'Lembrar mais tarde este mês'}
              </button>
            )}
          </div>
        </div>

        {/* Reminder Settings */}
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--color-line)] pb-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-ink)]">Ativar lembrete automático</p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                Mostra um aviso delicado quando o mês atual estiver sem fotografias.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.ativo}
              onClick={() => onUpdateSettings({ ...settings, ativo: !settings.ativo })}
              className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                settings.ativo ? 'bg-[var(--color-rose-accent)]' : 'bg-[var(--color-line-strong)]'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.ativo ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rem-dia" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                Dia do mês preferido
              </label>
              <select
                id="rem-dia"
                value={settings.diaMes}
                onChange={(e) => onUpdateSettings({ ...settings, diaMes: Number(e.target.value) })}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)] tabular-nums"
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    Dia {d} {d === 25 ? '(mesversário)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rem-hora" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                Hora preferida
              </label>
              <input
                id="rem-hora"
                type="time"
                value={settings.horaPreferida}
                onChange={(e) => onUpdateSettings({ ...settings, horaPreferida: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>

          {/* Browser Notification API */}
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-soft)]/70 p-4">
            <div className="flex items-start gap-3">
              {permission === 'granted' ? (
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-sage)]" />
              ) : (
                <BellOff className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--color-ink)]">
                  Notificações do navegador
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">
                  {permission === 'granted'
                    ? 'Permissão concedida neste dispositivo.'
                    : permission === 'denied'
                      ? 'Permissão bloqueada no navegador. Pode ativá-la nas definições do site.'
                      : permission === 'unsupported'
                        ? 'Este navegador não disponibiliza notificações nativas, mas o aviso no álbum continua ativo.'
                        : 'Permita receber um lembrete neste aparelho ao abrir o álbum sem fotos no mês atual.'}
                </p>

                {supportsNotification && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {permission !== 'granted' ? (
                      <button
                        type="button"
                        onClick={requestBrowserPermission}
                        className="min-h-[38px] cursor-pointer rounded-lg bg-[var(--color-ink)] px-3.5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        Permitir notificações
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={testing}
                        onClick={sendTestNotification}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper)] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {testing ? 'A enviar...' : 'Enviar teste agora'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
