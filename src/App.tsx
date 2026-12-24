import { Bell, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminModal } from './components/AdminModal';
import { CapulanaSpotlight } from './components/CapulanaSpotlight';
import { DiaryChapter } from './components/DiaryChapter';
import { FamilyMessages } from './components/FamilyMessages';
import { HeroSection } from './components/HeroSection';
import { HolidayGreetingBanner } from './components/HolidayGreetingBanner';
import { MonthsGallery } from './components/MonthsGallery';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PhotoLightbox } from './components/PhotoLightbox';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RemindersModal } from './components/RemindersModal';
import { SlideshowModal } from './components/SlideshowModal';
import { TopNav } from './components/TopNav';
import { VisitCounter } from './components/VisitCounter';
import {
  buildBackupJson,
  DEFAULT_BIRTH_DETAILS,
  DEFAULT_REMINDER_SETTINGS,
  loadAdminAuth,
  loadAdminSession,
  loadBirthDetails,
  loadDiaryEntries,
  loadGitHubConfig,
  loadHiddenIds,
  loadMessages,
  loadPhotos,
  loadReminderSettings,
  removeDiaryEntry,
  removeMessage,
  removePhoto,
  restoreFromBackup,
  saveAdminAuth,
  saveAdminSession,
  saveBirthDetails,
  saveDiaryEntry,
  saveGitHubConfig,
  saveHiddenIds,
  saveMessage,
  savePhoto,
  saveReminderSettings,
} from './lib/db';
import { CURATED_DIARY_NOTES, CURATED_PHOTOS } from './data/curatedAlbum';
import { pullPhotosFromGitHub, pushPhotoToGitHub } from './lib/github';
import type {
  AdminAuthRecord,
  BirthDetails,
  DiaryEntry,
  FamilyMessage,
  GitHubConfig,
  NavSection,
  PhotoItem,
  ReminderSettings,
  ToastNotice,
} from './types/album';
import { calcularIdade, getMonthLabel, getTodayIso } from './utils/dates';
import { createId } from './utils/media';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [messages, setMessages] = useState<FamilyMessage[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [birthDetails, setBirthDetails] = useState<BirthDetails>(DEFAULT_BIRTH_DETAILS);
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);
  const [adminAuth, setAdminAuth] = useState<AdminAuthRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [githubConfig, setGithubConfig] = useState<GitHubConfig>({ user: '', repo: '', token: '', branch: 'main' });

  // Modals
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<'fotos' | 'github' | 'conta'>('fotos');
  const [adminInitialMonth, setAdminInitialMonth] = useState<number | undefined>(undefined);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [slideshowPhotos, setSlideshowPhotos] = useState<PhotoItem[] | null>(null);

  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const pushToast = useCallback((texto: string, tipo: ToastNotice['tipo'] = 'info') => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, texto, tipo }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Hydrate persistent state
  useEffect(() => {
    setBirthDetails(loadBirthDetails());
    setReminderSettings(loadReminderSettings());
    setAdminAuth(loadAdminAuth());
    setIsAdmin(loadAdminSession());
    setGithubConfig(loadGitHubConfig());

    void (async () => {
      const hidden = new Set(loadHiddenIds());
      const [loadedPhotos, loadedMessages, loadedDiary] = await Promise.all([
        loadPhotos(),
        loadMessages(),
        loadDiaryEntries(),
      ]);

      const photoMap = new Map<string, PhotoItem>();
      for (const item of CURATED_PHOTOS) {
        if (!hidden.has(item.id)) photoMap.set(item.id, item);
      }
      for (const item of loadedPhotos) {
        if (!hidden.has(item.id)) photoMap.set(item.id, item);
      }
      const mergedPhotos = Array.from(photoMap.values()).sort(
        (a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm
      );

      const diaryMap = new Map<string, DiaryEntry>();
      for (const entry of CURATED_DIARY_NOTES) {
        if (!hidden.has(entry.id)) diaryMap.set(entry.id, entry);
      }
      for (const entry of loadedDiary) {
        if (!hidden.has(entry.id)) diaryMap.set(entry.id, entry);
      }
      const mergedDiary = Array.from(diaryMap.values()).sort(
        (a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm
      );

      setPhotos(mergedPhotos);
      setMessages(loadedMessages);
      setDiaryEntries(mergedDiary);
    })();
  }, []);

  // Track active nav section on scroll
  useEffect(() => {
    const sectionIds: NavSection[] = ['inicio', 'meses', 'mensagens', 'diario'];
    function handleScroll() {
      const scrollPos = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const todayIso = getTodayIso();
  const currentAge = useMemo(() => calcularIdade(todayIso), [todayIso]);
  const currentMonthIdx = Math.max(-1, Math.min(12, currentAge.meses));
  const currentMonthLabel = getMonthLabel(currentMonthIdx);

  const currentMonthPhotoCount = useMemo(
    () => photos.filter((p) => p.mes === currentMonthIdx).length,
    [photos, currentMonthIdx]
  );

  const filledMonthsCount = useMemo(() => {
    const set = new Set(photos.map((p) => p.mes));
    return set.size;
  }, [photos]);

  const featuredPhoto = useMemo(
    () => photos.find((p) => p.favorita) ?? photos[0] ?? null,
    [photos]
  );

  const shouldShowReminderBanner =
    reminderSettings.ativo &&
    currentMonthPhotoCount === 0 &&
    !reminderSettings.mesesDispensados.includes(currentMonthIdx);

  // Fire a gentle browser notification once per month if permitted and no photos yet
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted' ||
      !reminderSettings.ativo ||
      currentMonthPhotoCount > 0 ||
      reminderSettings.ultimaNotificacaoMes === currentMonthIdx
    ) {
      return;
    }

    const updated: ReminderSettings = {
      ...reminderSettings,
      ultimaNotificacaoMes: currentMonthIdx,
    };
    setReminderSettings(updated);
    saveReminderSettings(updated);
    try {
      new Notification('Álbum da Isis · Lembrete mensal', {
        body: `O capítulo "${currentMonthLabel}" ainda não tem fotografias. Registe este momento especial!`,
      });
    } catch {
      // Ignore if blocked by environment
    }
  }, [currentMonthIdx, currentMonthLabel, currentMonthPhotoCount, reminderSettings]);

  function handleNavigate(section: NavSection) {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleOpenAddPhotos(monthIndex?: number) {
    setAdminInitialTab('fotos');
    setAdminInitialMonth(monthIndex ?? currentMonthIdx);
    setAdminModalOpen(true);
  }

  function handleUpdateReminders(next: ReminderSettings) {
    setReminderSettings(next);
    saveReminderSettings(next);
  }

  async function handleAddPhotos(newItems: PhotoItem[], pushToGh: boolean) {
    const savedList: PhotoItem[] = [];
    for (const item of newItems) {
      let enriched = item;
      if (pushToGh && item.localDataUrl) {
        const remoteUrl = await pushPhotoToGitHub(githubConfig, item, item.localDataUrl);
        if (remoteUrl) {
          enriched = { ...item, remoteUrl };
        }
      }
      await savePhoto(enriched);
      savedList.push(enriched);
    }
    setPhotos((prev) =>
      [...savedList, ...prev].sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm)
    );
    pushToast(
      savedList.length === 1
        ? 'Fotografia guardada no álbum da Isis.'
        : `${savedList.length} ficheiros guardados no álbum.`,
      'sucesso'
    );
  }

  async function handleUpdatePhotoCaption(id: string, legenda: string) {
    const target = photos.find((p) => p.id === id);
    if (!target) return;
    const updated = { ...target, legenda };
    await savePhoto(updated);
    setPhotos((prev) => prev.map((p) => (p.id === id ? updated : p)));
    pushToast('Legenda atualizada.', 'sucesso');
  }

  async function handleDeletePhoto(id: string) {
    if (id.startsWith('curada-')) {
      const nextHidden = Array.from(new Set([...loadHiddenIds(), id]));
      saveHiddenIds(nextHidden);
    }
    await removePhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    pushToast('Fotografia removida do álbum.', 'info');
  }

  async function handleAddMessage(payload: {
    autor: string;
    parentesco: string;
    mensagem: string;
    mesDedicado: number | null;
  }) {
    const msg: FamilyMessage = {
      id: createId('msg'),
      autor: payload.autor,
      parentesco: payload.parentesco,
      mensagem: payload.mensagem,
      mesDedicado: payload.mesDedicado,
      criadoEm: new Date().toISOString(),
    };
    await saveMessage(msg);
    setMessages((prev) => [msg, ...prev]);
    pushToast('Mensagem guardada com carinho no mural.', 'sucesso');
  }

  async function handleDeleteMessage(id: string) {
    await removeMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
    pushToast('Mensagem removida.', 'info');
  }

  async function handleSaveDiaryEntry(
    payload: Omit<DiaryEntry, 'id' | 'criadoEm'>,
    existingId?: string
  ) {
    if (existingId) {
      const existing = diaryEntries.find((d) => d.id === existingId);
      const updated: DiaryEntry = {
        ...payload,
        id: existingId,
        criadoEm: existing?.criadoEm ?? Date.now(),
      };
      await saveDiaryEntry(updated);
      setDiaryEntries((prev) =>
        prev
          .map((d) => (d.id === existingId ? updated : d))
          .sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm)
      );
      pushToast('Página do diário atualizada.', 'sucesso');
      return;
    }

    const entry: DiaryEntry = {
      ...payload,
      id: createId('diario'),
      criadoEm: Date.now(),
    };
    await saveDiaryEntry(entry);
    setDiaryEntries((prev) =>
      [entry, ...prev].sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm)
    );
    pushToast('Nova página adicionada ao diário de bordo.', 'sucesso');
  }

  async function handleDeleteDiaryEntry(id: string) {
    if (id.startsWith('curada-')) {
      const nextHidden = Array.from(new Set([...loadHiddenIds(), id]));
      saveHiddenIds(nextHidden);
    }
    await removeDiaryEntry(id);
    setDiaryEntries((prev) => prev.filter((d) => d.id !== id));
    pushToast('Anotação removida do diário.', 'info');
  }

  function handleSaveBirthDetails(details: BirthDetails) {
    setBirthDetails(details);
    saveBirthDetails(details);
    pushToast('Ficha de nascimento atualizada.', 'sucesso');
  }

  function handleExportBackup() {
    const json = buildBackupJson({ birthDetails, photos, messages, diaryEntries });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `album-isis-copia-${todayIso}.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast('Cópia de segurança transferida.', 'sucesso');
  }

  async function handleImportBackup(rawJson: string) {
    try {
      const restored = await restoreFromBackup(rawJson);
      setPhotos(restored.photos);
      setMessages(restored.messages);
      setDiaryEntries(restored.diaryEntries);
      setBirthDetails(restored.birthDetails);
      pushToast('Cópia de segurança restaurada com sucesso.', 'sucesso');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Ficheiro inválido.', 'erro');
    }
  }

  async function handleSyncFromGitHub(cfg: GitHubConfig): Promise<number> {
    const remotePhotos = await pullPhotosFromGitHub(cfg);
    const existingFiles = new Set(photos.map((p) => p.ficheiro));
    let added = 0;
    const toAdd: PhotoItem[] = [];
    for (const item of remotePhotos) {
      if (!existingFiles.has(item.ficheiro)) {
        await savePhoto(item);
        toAdd.push(item);
        added += 1;
      }
    }
    if (toAdd.length > 0) {
      setPhotos((prev) =>
        [...toAdd, ...prev].sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm)
      );
    }
    return added;
  }

  function handlePlayMonthSlideshow(monthIndex: number | null) {
    const subset = monthIndex === null ? photos : photos.filter((p) => p.mes === monthIndex);
    if (subset.length > 0) {
      setSlideshowPhotos(subset);
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--color-paper)] pb-16 text-[var(--color-ink)] md:pb-0">
      <TopNav
        activeSection={activeSection}
        isAdmin={isAdmin}
        hasPendingReminder={shouldShowReminderBanner}
        onNavigate={handleNavigate}
        onOpenAdmin={() => {
          setAdminInitialTab('fotos');
          setAdminModalOpen(true);
        }}
        onOpenReminders={() => setRemindersOpen(true)}
      />

      {/* Quiet, dismissible current-month reminder banner */}
      {shouldShowReminderBanner && (
        <div className="border-b border-[var(--color-line)] bg-[var(--color-rose-tint)]/55">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 md:px-8">
            <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--color-ink)] md:text-sm">
              <Bell className="h-4 w-4 shrink-0 text-[var(--color-rose-accent)]" />
              <p>
                Lembrete mensal: o capítulo <span className="font-semibold">{currentMonthLabel}</span> ainda não tem fotografias.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenAddPhotos(currentMonthIdx)}
                className="min-h-[34px] cursor-pointer whitespace-nowrap rounded-md bg-[var(--color-rose-accent)] px-3 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
              >
                {isAdmin ? 'Atualizar agora' : 'Entrar'}
              </button>
              <button
                type="button"
                onClick={() => setRemindersOpen(true)}
                className="min-h-[34px] cursor-pointer whitespace-nowrap rounded-md px-2 text-xs font-medium text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
              >
                Configurar
              </button>
              <button
                type="button"
                onClick={() =>
                  handleUpdateReminders({
                    ...reminderSettings,
                    mesesDispensados: [...reminderSettings.mesesDispensados, currentMonthIdx],
                  })
                }
                aria-label="Dispensar lembrete deste mês"
                className="flex min-h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-md text-[var(--color-ink-muted)] hover:bg-white/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        <HolidayGreetingBanner childName={birthDetails.nomeCompleto || 'Isis Chume'} />

        <HeroSection
          birthDetails={birthDetails}
          featuredPhoto={featuredPhoto}
          photoCount={photos.length}
          messageCount={messages.length}
          diaryCount={diaryEntries.length}
          filledMonthsCount={filledMonthsCount}
          isAdmin={isAdmin}
          currentMonthHasPhotos={currentMonthPhotoCount > 0}
          onPlaySlideshow={() => handlePlayMonthSlideshow(null)}
          onOpenAddPhotos={() => handleOpenAddPhotos(currentMonthIdx)}
          onOpenReminders={() => setRemindersOpen(true)}
          onJumpToMessages={() => handleNavigate('mensagens')}
        />

        <CapulanaSpotlight
          photos={photos}
          onOpenLightbox={(id) => {
            setSelectedMonth(null);
            setLightboxId(id);
          }}
          onExploreMonth={(monthIdx) => {
            setSelectedMonth(monthIdx);
            handleNavigate('meses');
          }}
        />

        <MonthsGallery
          photos={photos}
          selectedMonth={selectedMonth}
          isAdmin={isAdmin}
          onSelectMonth={setSelectedMonth}
          onOpenLightbox={(id) => setLightboxId(id)}
          onOpenAddPhotosForMonth={(monthIdx) => handleOpenAddPhotos(monthIdx)}
          onPlayMonthSlideshow={handlePlayMonthSlideshow}
        />

        <FamilyMessages
          messages={messages}
          isAdmin={isAdmin}
          onAddMessage={handleAddMessage}
          onDeleteMessage={handleDeleteMessage}
        />

        <DiaryChapter
          entries={diaryEntries}
          birthDetails={birthDetails}
          isAdmin={isAdmin}
          onSaveEntry={handleSaveDiaryEntry}
          onDeleteEntry={handleDeleteDiaryEntry}
          onSaveBirthDetails={handleSaveBirthDetails}
          onRequestAdminLogin={() => setAdminModalOpen(true)}
        />
      </main>

      <footer className="border-t border-[var(--color-line)] bg-[var(--color-paper-soft)]/50">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-center text-xs text-[var(--color-ink-muted)] sm:flex-row sm:text-left md:px-8">
          <div className="space-y-1">
            <p>
              <span className="font-editorial text-base font-semibold text-[var(--color-ink)]">
                {birthDetails.nomeCompleto || 'Isis Chume'}
              </span>{' '}
              · Nascida em 25 de abril de 2026
            </p>
            <p className="text-[11px] text-[var(--color-ink-muted)] tabular-nums">
              © {new Date().getFullYear()} echpro, ei · Todos os direitos reservados
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <VisitCounter />
            <span aria-hidden="true" className="hidden text-[var(--color-line-strong)] sm:inline">
              |
            </span>
            <button
              type="button"
              onClick={() => setRemindersOpen(true)}
              className="cursor-pointer hover:text-[var(--color-rose-accent)]"
            >
              Lembretes
            </button>
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="cursor-pointer hover:text-[var(--color-rose-accent)]"
            >
              {isAdmin ? 'Painel Admin' : 'Admin'}
            </button>
            <PWAInstallButton variant="footer" />
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      {/* Modals */}
      {adminModalOpen && (
        <AdminModal
          isAdmin={isAdmin}
          adminAuth={adminAuth}
          githubConfig={githubConfig}
          initialTab={adminInitialTab}
          initialMonth={adminInitialMonth}
          onSetupAdmin={(record, keep) => {
            saveAdminAuth(record);
            setAdminAuth(record);
            saveAdminSession(true, keep);
            setIsAdmin(true);
            pushToast(`Bem-vindo(a), ${record.nome}. Acesso de administrador criado.`, 'sucesso');
          }}
          onLoginSuccess={(keep) => {
            saveAdminSession(true, keep);
            setIsAdmin(true);
            pushToast('Sessão de administrador iniciada.', 'sucesso');
          }}
          onLogout={() => {
            saveAdminSession(false);
            setIsAdmin(false);
            pushToast('Sessão terminada.', 'info');
          }}
          onUpdatePassword={(record) => {
            saveAdminAuth(record);
            setAdminAuth(record);
            pushToast('Palavra-passe atualizada.', 'sucesso');
          }}
          onAddPhotos={handleAddPhotos}
          onSaveGitHubConfig={(cfg) => {
            setGithubConfig(cfg);
            saveGitHubConfig(cfg);
          }}
          onSyncFromGitHub={handleSyncFromGitHub}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onClose={() => setAdminModalOpen(false)}
        />
      )}

      {remindersOpen && (
        <RemindersModal
          settings={reminderSettings}
          currentMonthPhotoCount={currentMonthPhotoCount}
          isAdmin={isAdmin}
          onUpdateSettings={handleUpdateReminders}
          onOpenAddPhotos={() => handleOpenAddPhotos(currentMonthIdx)}
          onClose={() => setRemindersOpen(false)}
          onNotifyToast={pushToast}
        />
      )}

      {lightboxId && (
        <PhotoLightbox
          photos={selectedMonth === null ? photos : photos.filter((p) => p.mes === selectedMonth)}
          activeId={lightboxId}
          isAdmin={isAdmin}
          onClose={() => setLightboxId(null)}
          onSelectId={setLightboxId}
          onUpdateCaption={handleUpdatePhotoCaption}
          onDeletePhoto={handleDeletePhoto}
        />
      )}

      {slideshowPhotos && slideshowPhotos.length > 0 && (
        <SlideshowModal
          photos={slideshowPhotos}
          onClose={() => setSlideshowPhotos(null)}
        />
      )}

      {/* Toast notices */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-20 z-50 flex max-w-xs flex-col gap-2 md:bottom-6"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`animate-soft-in rounded-xl border px-4 py-3 text-xs font-medium shadow-sm ${
                t.tipo === 'erro'
                  ? 'border-[#e7bfc8] bg-[#fff5f7] text-[#8f2438]'
                  : t.tipo === 'sucesso'
                    ? 'border-[#c7dfd3] bg-[#f4faf6] text-[#2f5a47]'
                    : 'border-[var(--color-line-strong)] bg-white text-[var(--color-ink)]'
              }`}
            >
              {t.texto}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
