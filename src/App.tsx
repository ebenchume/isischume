import { Bell, ChevronUp, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminModal } from './components/AdminModal';
import { CapulanaSpotlight } from './components/CapulanaSpotlight';
import { DiaryChapter } from './components/DiaryChapter';
import { EightMonthsSpotlight } from './components/EightMonthsSpotlight';
import { FamilyLockGate } from './components/FamilyLockGate';
import { FamilyMessages } from './components/FamilyMessages';
import { GrowthAndMilestones } from './components/GrowthAndMilestones';
import { HeroSection } from './components/HeroSection';
import { HolidayGreetingBanner } from './components/HolidayGreetingBanner';
import { MonthsGallery } from './components/MonthsGallery';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PhotoLightbox } from './components/PhotoLightbox';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RemindersModal } from './components/RemindersModal';
import { SlideshowModal } from './components/SlideshowModal';
import { TimeCapsuleSection } from './components/TimeCapsuleSection';
import { TopNav } from './components/TopNav';
import { VisitCounter } from './components/VisitCounter';
import {
  commentCloudPhoto,
  deleteCloudCapsule,
  deleteCloudDiary,
  deleteCloudGrowth,
  deleteCloudMessage,
  deleteCloudMilestone,
  deleteCloudPhoto,
  deleteCloudVaccine,
  fetchCloudAlbum,
  likeCloudPhoto,
  syncCloudCapsule,
  syncCloudDiary,
  syncCloudGrowth,
  syncCloudMessage,
  syncCloudMilestone,
  syncCloudPhoto,
  syncCloudVaccine,
  toggleCloudFavorite,
  updateCloudLock,
  verifyCloudUnlock,
} from './lib/cloudSync';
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
import {
  DEFAULT_GROWTH_RECORDS,
  DEFAULT_MILESTONES,
  DEFAULT_VACCINES,
} from './data/extraDefaults';
import { pullPhotosFromGitHub, pushPhotoToGitHub } from './lib/github';
import type {
  AdminAuthRecord,
  BirthDetails,
  DiaryEntry,
  FamilyLockState,
  FamilyMessage,
  GitHubConfig,
  GrowthRecord,
  MilestoneItem,
  NavSection,
  PhotoEngagement,
  PhotoItem,
  ReminderSettings,
  TimeCapsuleLetter,
  ToastNotice,
  VaccineItem,
} from './types/album';
import { calcularIdade, getMonthLabel, getTodayIso } from './utils/dates';
import { createId } from './utils/media';

const FAMILY_UNLOCK_SESSION_KEY = 'isis_family_unlocked_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [messages, setMessages] = useState<FamilyMessage[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [growth, setGrowth] = useState<GrowthRecord[]>(DEFAULT_GROWTH_RECORDS);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(DEFAULT_MILESTONES);
  const [capsules, setCapsules] = useState<TimeCapsuleLetter[]>([]);
  const [engagements, setEngagements] = useState<Record<string, PhotoEngagement>>({});
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [vaccines, setVaccines] = useState<VaccineItem[]>(DEFAULT_VACCINES);
  const [familyLock, setFamilyLock] = useState<FamilyLockState>({ ativo: false });
  const [familyUnlocked, setFamilyUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(FAMILY_UNLOCK_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [birthDetails, setBirthDetails] = useState<BirthDetails>(DEFAULT_BIRTH_DETAILS);
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);
  const [adminAuth, setAdminAuth] = useState<AdminAuthRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [githubConfig, setGithubConfig] = useState<GitHubConfig>({ user: '', repo: '', token: '', branch: 'main' });

  // Modals
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<'fotos' | 'vacinas' | 'github' | 'conta'>('fotos');
  const [adminInitialMonth, setAdminInitialMonth] = useState<number | undefined>(undefined);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [slideshowPhotos, setSlideshowPhotos] = useState<PhotoItem[] | null>(null);

  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const pushToast = useCallback((texto: string, tipo: ToastNotice['tipo'] = 'info') => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, texto, tipo }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Hydrate persistent state (IndexedDB + multi-device server sync)
  useEffect(() => {
    setBirthDetails(loadBirthDetails());
    setReminderSettings(loadReminderSettings());
    setAdminAuth(loadAdminAuth());
    setIsAdmin(loadAdminSession());
    setGithubConfig(loadGitHubConfig());

    void (async () => {
      const hidden = new Set(loadHiddenIds());
      const [loadedPhotos, loadedMessages, loadedDiary, cloud] = await Promise.all([
        loadPhotos(),
        loadMessages(),
        loadDiaryEntries(),
        fetchCloudAlbum(),
      ]);

      const photoMap = new Map<string, PhotoItem>();
      for (const item of CURATED_PHOTOS) {
        if (!hidden.has(item.id)) photoMap.set(item.id, item);
      }
      for (const item of loadedPhotos) {
        if (!hidden.has(item.id)) photoMap.set(item.id, item);
      }
      if (cloud?.customPhotos) {
        for (const item of cloud.customPhotos) {
          if (!hidden.has(item.id)) photoMap.set(item.id, item);
        }
      }
      const mergedPhotos = Array.from(photoMap.values()).sort(
        (a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm
      );

      const messageMap = new Map<string, FamilyMessage>();
      for (const msg of loadedMessages) messageMap.set(msg.id, msg);
      if (cloud?.messages) {
        for (const msg of cloud.messages) messageMap.set(msg.id, msg);
      }
      const mergedMessages = Array.from(messageMap.values()).sort((a, b) =>
        b.criadoEm.localeCompare(a.criadoEm)
      );

      const diaryMap = new Map<string, DiaryEntry>();
      for (const entry of CURATED_DIARY_NOTES) {
        if (!hidden.has(entry.id)) diaryMap.set(entry.id, entry);
      }
      for (const entry of loadedDiary) {
        if (!hidden.has(entry.id)) diaryMap.set(entry.id, entry);
      }
      if (cloud?.diaryEntries) {
        for (const entry of cloud.diaryEntries) {
          if (!hidden.has(entry.id)) diaryMap.set(entry.id, entry);
        }
      }
      const mergedDiary = Array.from(diaryMap.values()).sort(
        (a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm
      );

      const growthMap = new Map<string, GrowthRecord>();
      for (const rec of DEFAULT_GROWTH_RECORDS) {
        if (!hidden.has(rec.id)) growthMap.set(rec.id, rec);
      }
      if (cloud?.growth) {
        for (const rec of cloud.growth) {
          if (!hidden.has(rec.id)) growthMap.set(rec.id, rec);
        }
      }
      const mergedGrowth = Array.from(growthMap.values()).sort((a, b) =>
        b.data.localeCompare(a.data)
      );

      const milestoneMap = new Map<string, MilestoneItem>();
      for (const ms of DEFAULT_MILESTONES) {
        if (!hidden.has(ms.id)) milestoneMap.set(ms.id, ms);
      }
      if (cloud?.milestones) {
        for (const ms of cloud.milestones) {
          if (!hidden.has(ms.id)) milestoneMap.set(ms.id, ms);
        }
      }

      const vaccineMap = new Map<string, VaccineItem>();
      for (const vac of DEFAULT_VACCINES) {
        if (!hidden.has(vac.id)) vaccineMap.set(vac.id, vac);
      }
      if (cloud?.vaccines) {
        for (const vac of cloud.vaccines) {
          if (!hidden.has(vac.id)) vaccineMap.set(vac.id, vac);
        }
      }

      setPhotos(mergedPhotos);
      setMessages(mergedMessages);
      setDiaryEntries(mergedDiary);
      setGrowth(mergedGrowth);
      setMilestones(Array.from(milestoneMap.values()));
      setVaccines(Array.from(vaccineMap.values()));

      if (cloud) {
        setCapsules(cloud.capsules ?? []);
        setEngagements(cloud.engagements ?? {});
        setFavoriteIds(cloud.favoriteIds ?? []);
        setFamilyLock(cloud.lock ?? { ativo: false });
      }
    })();
  }, []);

  // Track active nav section and back-to-top button visibility on scroll
  useEffect(() => {
    const sectionIds: NavSection[] = ['inicio', 'meses', 'jornada', 'mensagens', 'diario'];
    function handleScroll() {
      setShowBackToTop(window.scrollY > 560);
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

  // Handle PWA launcher shortcuts (?atalho=mes-atual|mensagens|diario|capsula)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const shortcut = params.get('atalho');
    if (!shortcut) return;

    const timer = window.setTimeout(() => {
      if (shortcut === 'mes-atual') {
        setSelectedMonth(currentMonthIdx);
        document.getElementById('meses')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (shortcut === 'mensagens') {
        setActiveSection('mensagens');
        document.getElementById('mensagens')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (shortcut === 'diario') {
        setActiveSection('diario');
        document.getElementById('diario')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (shortcut === 'capsula') {
        document.getElementById('capsula')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      params.delete('atalho');
      const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [currentMonthIdx]);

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
      void syncCloudPhoto(enriched);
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
    if (!id.startsWith('curada-')) {
      void syncCloudPhoto(updated);
    }
    setPhotos((prev) => prev.map((p) => (p.id === id ? updated : p)));
    pushToast('Legenda atualizada.', 'sucesso');
  }

  async function handleDeletePhoto(id: string) {
    if (id.startsWith('curada-')) {
      const nextHidden = Array.from(new Set([...loadHiddenIds(), id]));
      saveHiddenIds(nextHidden);
    }
    await removePhoto(id);
    void deleteCloudPhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    pushToast('Fotografia removida do álbum.', 'info');
  }

  async function handleToggleFavorite(photoId: string) {
    setFavoriteIds((prev) =>
      prev.includes(photoId) ? prev.filter((id) => id !== photoId) : [...prev, photoId]
    );
    const res = await toggleCloudFavorite(photoId);
    if (res) {
      setFavoriteIds(res.favoriteIds);
      pushToast(res.favorited ? 'Guardada nas favoritas!' : 'Removida das favoritas.', 'sucesso');
    } else {
      pushToast('Favorita atualizada neste dispositivo.', 'info');
    }
  }

  async function handleLikePhoto(photoId: string) {
    setEngagements((prev) => {
      const current = prev[photoId] ?? { likes: 0, comments: [] };
      return {
        ...prev,
        [photoId]: { ...current, likes: current.likes + 1 },
      };
    });
    const res = await likeCloudPhoto(photoId);
    if (res?.engagement) {
      setEngagements((prev) => ({ ...prev, [photoId]: res.engagement }));
    }
  }

  async function handleAddComment(photoId: string, autor: string, texto: string) {
    const newComment = {
      id: createId('cmt'),
      autor,
      texto,
      criadoEm: Date.now(),
    };
    setEngagements((prev) => {
      const current = prev[photoId] ?? { likes: 0, comments: [] };
      return {
        ...prev,
        [photoId]: { ...current, comments: [...current.comments, newComment] },
      };
    });
    const res = await commentCloudPhoto(photoId, {
      id: newComment.id,
      autor,
      texto,
    });
    if (res?.engagement) {
      setEngagements((prev) => ({ ...prev, [photoId]: res.engagement }));
    }
    pushToast('Comentário adicionado com carinho.', 'sucesso');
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
    void syncCloudMessage(msg);
    setMessages((prev) => [msg, ...prev]);
    pushToast('Mensagem guardada com carinho no mural.', 'sucesso');
  }

  async function handleDeleteMessage(id: string) {
    await removeMessage(id);
    void deleteCloudMessage(id);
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
      void syncCloudDiary(updated);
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
    void syncCloudDiary(entry);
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
    void deleteCloudDiary(id);
    setDiaryEntries((prev) => prev.filter((d) => d.id !== id));
    pushToast('Anotação removida do diário.', 'info');
  }

  async function handleSaveGrowth(item: GrowthRecord) {
    setGrowth((prev) => {
      const exists = prev.some((r) => r.id === item.id);
      const next = exists ? prev.map((r) => (r.id === item.id ? item : r)) : [item, ...prev];
      return next.sort((a, b) => b.data.localeCompare(a.data));
    });
    await syncCloudGrowth(item);
    pushToast('Medição de crescimento registada.', 'sucesso');
  }

  async function handleDeleteGrowth(id: string) {
    if (id.startsWith('crescimento-')) {
      saveHiddenIds(Array.from(new Set([...loadHiddenIds(), id])));
    }
    setGrowth((prev) => prev.filter((r) => r.id !== id));
    await deleteCloudGrowth(id);
    pushToast('Medição removida.', 'info');
  }

  async function handleSaveMilestone(item: MilestoneItem) {
    setMilestones((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      return exists ? prev.map((m) => (m.id === item.id ? item : m)) : [...prev, item];
    });
    await syncCloudMilestone(item);
    pushToast('Marco guardado em «Primeiras vezes».', 'sucesso');
  }

  async function handleDeleteMilestone(id: string) {
    if (id.startsWith('marco-')) {
      saveHiddenIds(Array.from(new Set([...loadHiddenIds(), id])));
    }
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    await deleteCloudMilestone(id);
    pushToast('Marco removido.', 'info');
  }

  async function handleSaveCapsule(letter: Omit<TimeCapsuleLetter, 'bloqueada'>) {
    const res = await syncCloudCapsule(letter);
    const saved: TimeCapsuleLetter = res?.item ?? {
      ...letter,
      bloqueada: letter.abrirEmIso > todayIso,
      mensagem: letter.abrirEmIso > todayIso ? '' : letter.mensagem,
    };
    setCapsules((prev) => [saved, ...prev.filter((c) => c.id !== saved.id)]);
    pushToast('Carta selada na cápsula do tempo!', 'sucesso');
  }

  async function handleDeleteCapsule(id: string) {
    setCapsules((prev) => prev.filter((c) => c.id !== id));
    await deleteCloudCapsule(id);
    pushToast('Carta removida da cápsula.', 'info');
  }

  async function handleSaveVaccine(item: VaccineItem) {
    setVaccines((prev) => {
      const exists = prev.some((v) => v.id === item.id);
      return exists ? prev.map((v) => (v.id === item.id ? item : v)) : [...prev, item];
    });
    await syncCloudVaccine(item);
    pushToast('Registo de vacina atualizado.', 'sucesso');
  }

  async function handleDeleteVaccine(id: string) {
    if (id.startsWith('vac-')) {
      saveHiddenIds(Array.from(new Set([...loadHiddenIds(), id])));
    }
    setVaccines((prev) => prev.filter((v) => v.id !== id));
    await deleteCloudVaccine(id);
    pushToast('Vacina removida do calendário.', 'info');
  }

  async function handleUpdateFamilyLock(payload: {
    ativo: boolean;
    codigo?: string;
    dica?: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const res = await updateCloudLock(payload);
    if (res.error) {
      pushToast(res.error, 'erro');
      return { ok: false, error: res.error };
    }
    if (res.lock) {
      setFamilyLock(res.lock);
      if (res.lock.ativo) {
        try {
          sessionStorage.setItem(FAMILY_UNLOCK_SESSION_KEY, '1');
        } catch {
          // ignore
        }
        setFamilyUnlocked(true);
      }
      pushToast(
        res.lock.ativo
          ? 'Código privado da família ativado.'
          : 'Código privado desativado.',
        'sucesso'
      );
    }
    return { ok: true };
  }

  async function handleUnlockFamily(codigo: string): Promise<{ ok: boolean; error?: string }> {
    const res = await verifyCloudUnlock(codigo);
    if (res.ok) {
      try {
        sessionStorage.setItem(FAMILY_UNLOCK_SESSION_KEY, '1');
      } catch {
        // ignore
      }
      setFamilyUnlocked(true);
      pushToast('Bem-vindo(a) ao álbum da Isis Chume!', 'sucesso');
    }
    return res;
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
    const subset =
      monthIndex === -99
        ? photos.filter((p) => favoriteIds.includes(p.id))
        : monthIndex === null
          ? photos
          : photos.filter((p) => p.mes === monthIndex);
    if (subset.length > 0) {
      setSlideshowPhotos(subset);
    }
  }

  const lightboxPhotos = useMemo(() => {
    if (selectedMonth === -99) return photos.filter((p) => favoriteIds.includes(p.id));
    if (selectedMonth === null) return photos;
    return photos.filter((p) => p.mes === selectedMonth);
  }, [photos, selectedMonth, favoriteIds]);

  if (familyLock.ativo && !familyUnlocked && !isAdmin) {
    return <FamilyLockGate lock={familyLock} onUnlock={handleUnlockFamily} />;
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
          onOpenCoverLightbox={(id) => {
            setSelectedMonth(null);
            setLightboxId(id);
          }}
        />

        <EightMonthsSpotlight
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
          favoriteIds={favoriteIds}
          engagements={engagements}
          onSelectMonth={setSelectedMonth}
          onOpenLightbox={(id) => setLightboxId(id)}
          onOpenAddPhotosForMonth={(monthIdx) => handleOpenAddPhotos(monthIdx)}
          onPlayMonthSlideshow={handlePlayMonthSlideshow}
        />

        <GrowthAndMilestones
          growth={growth}
          milestones={milestones}
          photos={photos}
          isAdmin={isAdmin}
          onSaveGrowth={handleSaveGrowth}
          onDeleteGrowth={handleDeleteGrowth}
          onSaveMilestone={handleSaveMilestone}
          onDeleteMilestone={handleDeleteMilestone}
          onOpenLightbox={(id) => {
            setSelectedMonth(null);
            setLightboxId(id);
          }}
        />

        <FamilyMessages
          messages={messages}
          isAdmin={isAdmin}
          onAddMessage={handleAddMessage}
          onDeleteMessage={handleDeleteMessage}
        />

        <TimeCapsuleSection
          capsules={capsules}
          isAdmin={isAdmin}
          onSaveCapsule={handleSaveCapsule}
          onDeleteCapsule={handleDeleteCapsule}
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

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Voltar ao topo"
          title="Voltar ao topo"
          className="animate-soft-in fixed right-4 bottom-20 z-30 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-line-strong)] bg-[#fff5f9]/95 text-[var(--color-rose-accent)] shadow-md backdrop-blur-sm transition hover:bg-[var(--color-rose-accent)] hover:text-white md:right-6 md:bottom-6"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}

      {/* Modals */}
      {adminModalOpen && (
        <AdminModal
          isAdmin={isAdmin}
          adminAuth={adminAuth}
          githubConfig={githubConfig}
          vaccines={vaccines}
          familyLock={familyLock}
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
          onSaveVaccine={handleSaveVaccine}
          onDeleteVaccine={handleDeleteVaccine}
          onUpdateFamilyLock={handleUpdateFamilyLock}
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
          photos={lightboxPhotos}
          activeId={lightboxId}
          isAdmin={isAdmin}
          childName={birthDetails.nomeCompleto || 'Isis Chume'}
          favoriteIds={favoriteIds}
          engagements={engagements}
          onClose={() => setLightboxId(null)}
          onSelectId={setLightboxId}
          onUpdateCaption={handleUpdatePhotoCaption}
          onDeletePhoto={handleDeletePhoto}
          onToggleFavorite={handleToggleFavorite}
          onLikePhoto={handleLikePhoto}
          onAddComment={handleAddComment}
          onNotifyToast={pushToast}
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
