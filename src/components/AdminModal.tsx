import {
  CheckCircle2,
  Circle,
  CloudUpload,
  Download,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
  AdminAuthRecord,
  FamilyLockState,
  GitHubConfig,
  PhotoItem,
  VaccineItem,
} from '../types/album';
import { formatarDataCurta, getFirstYearMonths, getTodayIso, monthIndexFromDate } from '../utils/dates';
import { createId, generateSaltHex, hashPassword, prepararFicheiroMedia } from '../utils/media';

interface AdminModalProps {
  isAdmin: boolean;
  adminAuth: AdminAuthRecord | null;
  githubConfig: GitHubConfig;
  vaccines: VaccineItem[];
  familyLock: FamilyLockState;
  initialTab?: 'fotos' | 'vacinas' | 'github' | 'conta';
  initialMonth?: number;
  onSetupAdmin: (record: AdminAuthRecord, keepSignedIn: boolean) => void;
  onLoginSuccess: (keepSignedIn: boolean) => void;
  onLogout: () => void;
  onUpdatePassword: (record: AdminAuthRecord) => void;
  onAddPhotos: (items: PhotoItem[], pushToGitHub: boolean) => Promise<void>;
  onSaveVaccine: (item: VaccineItem) => Promise<void>;
  onDeleteVaccine: (id: string) => Promise<void>;
  onUpdateFamilyLock: (payload: { ativo: boolean; codigo?: string; dica?: string }) => Promise<{ ok: boolean; error?: string }>;
  onSaveGitHubConfig: (cfg: GitHubConfig) => void;
  onSyncFromGitHub: (cfg: GitHubConfig) => Promise<number>;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => Promise<void>;
  onClose: () => void;
}

export function AdminModal({
  isAdmin,
  adminAuth,
  githubConfig,
  vaccines,
  familyLock,
  initialTab = 'fotos',
  initialMonth,
  onSetupAdmin,
  onLoginSuccess,
  onLogout,
  onUpdatePassword,
  onAddPhotos,
  onSaveVaccine,
  onDeleteVaccine,
  onUpdateFamilyLock,
  onSaveGitHubConfig,
  onSyncFromGitHub,
  onExportBackup,
  onImportBackup,
  onClose,
}: AdminModalProps) {
  const months = getFirstYearMonths();
  const [activeTab, setActiveTab] = useState<'fotos' | 'vacinas' | 'github' | 'conta'>(initialTab);
  const [vacName, setVacName] = useState('');
  const [vacAge, setVacAge] = useState('');
  const [lockCode, setLockCode] = useState('');
  const [lockHint, setLockHint] = useState(familyLock.dica ?? '');
  const [lockFeedback, setLockFeedback] = useState('');

  // Auth states
  const [adminNome, setAdminNome] = useState(adminAuth?.nome ?? 'Pais da Isis');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Upload states
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [photoDate, setPhotoDate] = useState(getTodayIso());
  const [photoMonth, setPhotoMonth] = useState<number>(
    initialMonth !== undefined ? initialMonth : monthIndexFromDate(getTodayIso())
  );
  const [caption, setCaption] = useState('');
  const [syncToGhOnUpload, setSyncToGhOnUpload] = useState(
    Boolean(githubConfig.user && githubConfig.repo && githubConfig.token)
  );
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  // GitHub config draft
  const [ghDraft, setGhDraft] = useState<GitHubConfig>(githubConfig);
  const [ghStatus, setGhStatus] = useState('');
  const [ghBusy, setGhBusy] = useState(false);

  // Change password draft
  const [newPass, setNewPass] = useState('');
  const [newPassConfirm, setNewPassConfirm] = useState('');
  const [passFeedback, setPassFeedback] = useState('');

  useEffect(() => {
    if (initialMonth !== undefined) {
      setPhotoMonth(initialMonth);
    }
  }, [initialMonth]);

  useEffect(() => {
    const urls = selectedFiles.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [selectedFiles]);

  async function handleFirstSetup(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (adminNome.trim().length < 2) {
      setAuthError('Indique o nome do administrador.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Escolha uma palavra-passe com pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPass) {
      setAuthError('As palavras-passe não coincidem.');
      return;
    }
    setAuthBusy(true);
    try {
      const salt = generateSaltHex();
      const hash = await hashPassword(password, salt);
      onSetupAdmin(
        { nome: adminNome.trim(), salt, hash, criadoEm: Date.now() },
        keepSignedIn
      );
      setPassword('');
      setConfirmPass('');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (!adminAuth) return;
    setAuthBusy(true);
    try {
      const computed = await hashPassword(password, adminAuth.salt);
      if (computed !== adminAuth.hash) {
        setAuthError('Palavra-passe incorreta. Tente novamente.');
        return;
      }
      setPassword('');
      onLoginSuccess(keepSignedIn);
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setUploadStatus('Escolha pelo menos uma fotografia ou vídeo MP4.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(photoDate)) {
      setUploadStatus('Selecione uma data válida.');
      return;
    }

    setUploading(true);
    setUploadStatus(`A preparar ${selectedFiles.length} ficheiro(s)...`);

    try {
      const created: PhotoItem[] = [];
      for (let i = 0; i < selectedFiles.length; i += 1) {
        const file = selectedFiles[i];
        setUploadStatus(`A otimizar ${i + 1} de ${selectedFiles.length}...`);
        const prepared = await prepararFicheiroMedia(file);
        const ficheiro = `fotos/${photoDate}-${Date.now()}-${i}.${prepared.ext}`;
        created.push({
          id: createId('foto'),
          ficheiro,
          data: photoDate,
          mes: photoMonth,
          legenda: caption.trim(),
          tipo: prepared.tipo,
          localDataUrl: prepared.dataUrl,
          criadoEm: Date.now() + i,
        });
      }

      const shouldPush =
        syncToGhOnUpload && Boolean(githubConfig.user && githubConfig.repo && githubConfig.token);
      setUploadStatus(shouldPush ? 'A guardar e sincronizar com o GitHub...' : 'A guardar no álbum...');
      await onAddPhotos(created, shouldPush);

      setSelectedFiles([]);
      setCaption('');
      setUploadStatus('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      onClose();
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Erro ao processar as fotografias.');
    } finally {
      setUploading(false);
    }
  }

  async function handlePullGitHub() {
    setGhStatus('');
    setGhBusy(true);
    try {
      onSaveGitHubConfig(ghDraft);
      const count = await onSyncFromGitHub(ghDraft);
      setGhStatus(
        count > 0
          ? `${count} fotografia(s) importada(s) do GitHub.`
          : 'Ligação verificada. Não foram encontradas fotos novas em fotos.json.'
      );
    } catch (err) {
      setGhStatus(err instanceof Error ? err.message : 'Falha na ligação ao GitHub.');
    } finally {
      setGhBusy(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPassFeedback('');
    if (!adminAuth) return;
    if (newPass.length < 6) {
      setPassFeedback('A nova palavra-passe deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPass !== newPassConfirm) {
      setPassFeedback('As palavras-passe não coincidem.');
      return;
    }
    const salt = generateSaltHex();
    const hash = await hashPassword(newPass, salt);
    onUpdatePassword({ ...adminAuth, salt, hash });
    setNewPass('');
    setNewPassConfirm('');
    setPassFeedback('Palavra-passe atualizada com sucesso.');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Área de administrador"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1c1116]/60 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 md:rounded-2xl md:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--color-line-strong)] md:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-line)] pb-4">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {isAdmin ? `Sessão ativa · ${adminAuth?.nome ?? 'Administrador'}` : 'Acesso restrito aos pais'}
            </p>
            <h2 className="font-editorial mt-0.5 text-3xl font-semibold text-[var(--color-ink)]">
              {isAdmin ? 'Painel de administrador' : adminAuth ? 'Iniciar sessão' : 'Criar acesso de administrador'}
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

        {/* NOT LOGGED IN: Setup or Login */}
        {!isAdmin ? (
          adminAuth ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <p className="text-sm text-[var(--color-ink-soft)]">
                Introduza a palavra-passe de administrador para adicionar fotografias, escrever no diário de bordo e gerir as mensagens.
              </p>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  Palavra-passe
                </label>
                <input
                  id="login-pass"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-rose-accent)] focus:outline-none"
                  required
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-ink-soft)]">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-rose-accent)]"
                />
                Manter sessão iniciada neste dispositivo
              </label>

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#9f2b40]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                {authBusy ? 'A verificar...' : 'Entrar no painel'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleFirstSetup} className="mt-5 space-y-4">
              <p className="text-sm text-[var(--color-ink-soft)]">
                Defina o seu nome e uma palavra-passe para proteger o álbum. Só quem tiver esta senha poderá adicionar ou apagar fotografias e páginas do diário.
              </p>

              <div>
                <label htmlFor="setup-nome" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                  Nome do responsável
                </label>
                <input
                  id="setup-nome"
                  type="text"
                  maxLength={60}
                  value={adminNome}
                  onChange={(e) => setAdminNome(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-sm text-[var(--color-ink)]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="setup-pass" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                    Palavra-passe (mín. 6)
                  </label>
                  <input
                    id="setup-pass"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-sm text-[var(--color-ink)]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="setup-pass2" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                    Confirmar palavra-passe
                  </label>
                  <input
                    id="setup-pass2"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-sm text-[var(--color-ink)]"
                    required
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-ink-soft)]">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-rose-accent)]"
                />
                Manter sessão iniciada neste dispositivo
              </label>

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#9f2b40]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)]"
              >
                <KeyRound className="h-4 w-4" />
                {authBusy ? 'A configurar...' : 'Criar acesso e entrar'}
              </button>
            </form>
          )
        ) : (
          /* LOGGED IN ADMIN WORKSPACE */
          <div className="mt-4">
            <div className="flex gap-1 overflow-x-auto rounded-lg bg-[var(--color-paper-soft)] p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'fotos'}
                onClick={() => setActiveTab('fotos')}
                className={`min-h-[38px] shrink-0 flex-1 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  activeTab === 'fotos'
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                Fotos
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'vacinas'}
                onClick={() => setActiveTab('vacinas')}
                className={`min-h-[38px] shrink-0 flex-1 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  activeTab === 'vacinas'
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                Vacinas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'github'}
                onClick={() => setActiveTab('github')}
                className={`min-h-[38px] shrink-0 flex-1 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  activeTab === 'github'
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                GitHub
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'conta'}
                onClick={() => setActiveTab('conta')}
                className={`min-h-[38px] shrink-0 flex-1 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  activeTab === 'conta'
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                }`}
              >
                Privacidade
              </button>
            </div>

            {/* TAB 1B: PRIVATE VACCINE CALENDAR */}
            {activeTab === 'vacinas' && (
              <div className="mt-5 space-y-4">
                <p className="text-xs leading-relaxed text-[var(--color-ink-soft)]">
                  Registo privado dos pais (visível apenas no painel de administrador) para acompanhar as vacinas e consultas do primeiro ano.
                </p>

                <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {vaccines.map((v) => (
                    <li
                      key={v.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[var(--color-line)] bg-white p-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          void onSaveVaccine({
                            ...v,
                            tomada: !v.tomada,
                            dataTomada: !v.tomada ? getTodayIso() : undefined,
                          })
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 text-left"
                      >
                        {v.tomada ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-rose-accent)]" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-line-strong)]" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-semibold ${
                              v.tomada ? 'text-[var(--color-ink-muted)] line-through' : 'text-[var(--color-ink)]'
                            }`}
                          >
                            {v.nome}
                          </p>
                          <p className="text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                            {v.idadeAlvo}
                            {v.dataTomada ? ` · Tomada em ${formatarDataCurta(v.dataTomada)}` : ''}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteVaccine(v.id)}
                        aria-label="Remover vacina"
                        className="cursor-pointer rounded p-1 text-[var(--color-ink-muted)] hover:text-[#9f2b40]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!vacName.trim()) return;
                    await onSaveVaccine({
                      id: createId('vac'),
                      nome: vacName.trim(),
                      idadeAlvo: vacAge.trim() || 'Consulta',
                      tomada: false,
                    });
                    setVacName('');
                    setVacAge('');
                  }}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={vacName}
                    onChange={(e) => setVacName(e.target.value)}
                    placeholder="Nova vacina ou consulta"
                    className="min-h-[40px] flex-1 rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={vacAge}
                    onChange={(e) => setVacAge(e.target.value)}
                    placeholder="Ex.: 9 meses"
                    className="min-h-[40px] rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-xs sm:w-28"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg bg-[var(--color-rose-accent)] px-3.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar
                  </button>
                </form>
              </div>
            )}

            {/* TAB 1: UPLOAD PHOTOS */}
            {activeTab === 'fotos' && (
              <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/mp4"
                    multiple
                    hidden
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      setSelectedFiles(files);
                      setUploadStatus('');
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[110px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-line-strong)] bg-white px-4 py-6 text-center transition-colors hover:border-[var(--color-rose-accent)] hover:bg-[var(--color-paper-soft)]/50"
                  >
                    <ImagePlus className="h-6 w-6 text-[var(--color-rose-accent)]" />
                    <span className="mt-2 text-sm font-medium text-[var(--color-ink)]">
                      {selectedFiles.length > 0
                        ? `${selectedFiles.length} ficheiro(s) selecionado(s)`
                        : 'Escolher fotografias ou vídeos MP4'}
                    </span>
                    <span className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                      As fotografias são otimizadas automaticamente no telemóvel ou computador
                    </span>
                  </button>
                </div>

                {previews.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {previews.slice(0, 8).map((url, idx) => (
                      <div
                        key={url}
                        className="aspect-square overflow-hidden rounded-lg border border-[var(--color-line)] bg-[var(--color-paper-soft)]"
                      >
                        {selectedFiles[idx]?.type.startsWith('video/') ? (
                          <video src={url} muted className="h-full w-full object-cover" />
                        ) : (
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="up-data" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                      Data das fotografias
                    </label>
                    <input
                      id="up-data"
                      type="date"
                      value={photoDate}
                      onChange={(e) => {
                        setPhotoDate(e.target.value);
                        if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                          setPhotoMonth(monthIndexFromDate(e.target.value));
                        }
                      }}
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)] tabular-nums"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="up-mes" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                      Capítulo do álbum
                    </label>
                    <select
                      id="up-mes"
                      value={photoMonth}
                      onChange={(e) => setPhotoMonth(Number(e.target.value))}
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
                    >
                      {months.map((m) => (
                        <option key={m.index} value={m.index}>
                          {m.titulo} ({m.subtitulo})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="up-legenda" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                    Legenda (opcional)
                  </label>
                  <input
                    id="up-legenda"
                    type="text"
                    maxLength={180}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Ex.: Primeiro banho em casa com os avós"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3.5 text-sm text-[var(--color-ink)]"
                  />
                </div>

                {githubConfig.user && githubConfig.repo && githubConfig.token && (
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-ink-soft)]">
                    <input
                      type="checkbox"
                      checked={syncToGhOnUpload}
                      onChange={(e) => setSyncToGhOnUpload(e.target.checked)}
                      className="h-4 w-4 accent-[var(--color-rose-accent)]"
                    />
                    Enviar também para o repositório GitHub ({githubConfig.user}/{githubConfig.repo})
                  </label>
                )}

                {uploadStatus && (
                  <p role="status" className="text-xs font-medium text-[var(--color-rose-accent)]">
                    {uploadStatus}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploading || selectedFiles.length === 0}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-rose-accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-rose-hover)] disabled:opacity-55"
                >
                  <CloudUpload className="h-4 w-4" />
                  {uploading ? 'A guardar...' : 'Guardar no álbum'}
                </button>
              </form>
            )}

            {/* TAB 2: OPTIONAL GITHUB SYNC (from attached index_45a02af0.html) */}
            {activeTab === 'github' && (
              <div className="mt-5 space-y-4">
                <p className="text-xs leading-relaxed text-[var(--color-ink-soft)]">
                  Opcional: ligue um repositório GitHub (compatível com o ficheiro <span className="font-medium">fotos.json</span>) para sincronizar as fotografias entre telemóveis. O token fica guardado apenas neste aparelho.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gh-user" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                      Utilizador do GitHub
                    </label>
                    <input
                      id="gh-user"
                      type="text"
                      value={ghDraft.user}
                      onChange={(e) => setGhDraft((p) => ({ ...p, user: e.target.value.trim() }))}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="gh-repo" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                      Repositório
                    </label>
                    <input
                      id="gh-repo"
                      type="text"
                      placeholder="album-isis"
                      value={ghDraft.repo}
                      onChange={(e) => setGhDraft((p) => ({ ...p, repo: e.target.value.trim() }))}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="gh-token" className="block text-xs font-medium text-[var(--color-ink-soft)]">
                    Token de acesso pessoal
                  </label>
                  <input
                    id="gh-token"
                    type="password"
                    value={ghDraft.token}
                    onChange={(e) => setGhDraft((p) => ({ ...p, token: e.target.value.trim() }))}
                    placeholder="ghp_..."
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-line-strong)] bg-white px-3 text-sm text-[var(--color-ink)]"
                  />
                </div>

                {ghStatus && (
                  <p role="status" className="text-xs font-medium text-[var(--color-ink-soft)]">
                    {ghStatus}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveGitHubConfig(ghDraft);
                      setGhStatus('Ligação ao GitHub guardada neste aparelho.');
                    }}
                    className="min-h-[42px] cursor-pointer rounded-lg bg-[var(--color-rose-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
                  >
                    Guardar ligação
                  </button>
                  <button
                    type="button"
                    disabled={ghBusy}
                    onClick={handlePullGitHub}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white px-4 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${ghBusy ? 'animate-spin' : ''}`} />
                    Importar de fotos.json
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: PRIVACY, ACCOUNT & BACKUP */}
            {activeTab === 'conta' && (
              <div className="mt-5 space-y-5">
                <div className="rounded-xl border border-[var(--color-line)] bg-white p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[var(--color-rose-accent)]" />
                    <h3 className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
                      Código da família (álbum privado)
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--color-ink-soft)]">
                    {familyLock.ativo
                      ? 'O álbum está protegido com um código de família.'
                      : 'Opcional: defina um código para que apenas familiares convidados vejam as fotos.'}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="password"
                      value={lockCode}
                      onChange={(e) => setLockCode(e.target.value)}
                      placeholder="Novo código (mín. 4 dígitos)"
                      className="min-h-[40px] rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={lockHint}
                      onChange={(e) => setLockHint(e.target.value)}
                      placeholder="Dica opcional (ex.: data especial)"
                      className="min-h-[40px] rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-xs"
                    />
                  </div>
                  {lockFeedback && (
                    <p className="text-xs font-medium text-[var(--color-ink-soft)]">{lockFeedback}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await onUpdateFamilyLock({
                          ativo: true,
                          codigo: lockCode.trim(),
                          dica: lockHint.trim(),
                        });
                        if (res.ok) {
                          setLockCode('');
                          setLockFeedback('Código de família ativado.');
                        } else {
                          setLockFeedback(res.error || 'Erro ao ativar.');
                        }
                      }}
                      className="min-h-[38px] cursor-pointer rounded-lg bg-[var(--color-rose-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--color-rose-hover)]"
                    >
                      {familyLock.ativo ? 'Atualizar código' : 'Ativar proteção'}
                    </button>
                    {familyLock.ativo && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await onUpdateFamilyLock({ ativo: false });
                          if (res.ok) setLockFeedback('Proteção desativada.');
                        }}
                        className="min-h-[38px] cursor-pointer rounded-lg border border-[var(--color-line-strong)] px-3 text-xs font-medium text-[#9f2b40]"
                      >
                        Desativar
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--color-line)] bg-white p-4">
                  <h3 className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
                    Cópia de segurança
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
                    Exporte ou restaure mensagens, páginas do diário e fotografias num ficheiro JSON.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onExportBackup}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Exportar cópia
                    </button>
                    <input
                      ref={backupInputRef}
                      type="file"
                      accept="application/json"
                      hidden
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        await onImportBackup(text);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => backupInputRef.current?.click()}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-soft)]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Restaurar cópia
                    </button>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="rounded-xl border border-[var(--color-line)] bg-white p-4 space-y-3">
                  <h3 className="font-editorial text-xl font-semibold text-[var(--color-ink)]">
                    Alterar palavra-passe
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="password"
                      placeholder="Nova palavra-passe"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-xs text-[var(--color-ink)]"
                    />
                    <input
                      type="password"
                      placeholder="Confirmar nova senha"
                      value={newPassConfirm}
                      onChange={(e) => setNewPassConfirm(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 text-xs text-[var(--color-ink)]"
                    />
                  </div>
                  {passFeedback && (
                    <p className="text-xs font-medium text-[var(--color-ink-soft)]">{passFeedback}</p>
                  )}
                  <button
                    type="submit"
                    className="min-h-[38px] cursor-pointer rounded-lg bg-[var(--color-ink)] px-4 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Atualizar palavra-passe
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--color-line-strong)] bg-white px-4 text-sm font-medium text-[#9f2b40] hover:bg-[#fcecef]"
                >
                  <LogOut className="h-4 w-4" />
                  Terminar sessão de administrador
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
