export type NavSection = 'inicio' | 'meses' | 'mensagens' | 'diario';

export type MediaKind = 'image' | 'video';

export interface PhotoItem {
  id: string;
  /** File path / filename (compatible with GitHub fotos.json format) */
  ficheiro: string;
  /** ISO YYYY-MM-DD */
  data: string;
  /** Month index: -1 (antes de nascer), 0 (recém-nascida / 1.º mês) to 12 (1.º ano) */
  mes: number;
  legenda: string;
  tipo: MediaKind;
  /** Stored only inside IndexedDB locally or resolved dynamically for GitHub */
  localDataUrl?: string;
  /** Remote raw/download URL when synced with GitHub */
  remoteUrl?: string;
  /** Optional poster image URL for MP4 videos */
  posterUrl?: string;
  criadoEm: number;
  favorita?: boolean;
  origem?: 'curada' | 'utilizador';
}

export interface FamilyMessage {
  id: string;
  autor: string;
  parentesco: string;
  mensagem: string;
  mesDedicado?: number | null;
  criadoEm: string; // ISO string
}

export type DiaryCategory =
  | 'Primeira vez'
  | 'Saúde e crescimento'
  | 'Nota dos pais'
  | 'Rotina e sono'
  | 'Momento especial';

export interface DiaryEntry {
  id: string;
  titulo: string;
  data: string; // ISO YYYY-MM-DD
  categoria: DiaryCategory;
  conteudo: string;
  pesoKg?: string;
  alturaCm?: string;
  criadoEm: number;
}

export interface BirthDetails {
  nomeCompleto: string;
  dataNascimento: string; // 2026-04-25
  horaNascimento: string;
  localNascimento: string;
  pesoNascimento: string;
  alturaNascimento: string;
  mensagemBoasVindas: string;
}

export interface ReminderSettings {
  ativo: boolean;
  diaMes: number; // 1..28, default 25
  horaPreferida: string; // HH:mm
  mesesDispensados: number[]; // months where user clicked "lembrar depois"
  ultimaNotificacaoMes: number | null;
  browserPermission: NotificationPermission | 'unsupported';
}

export interface GitHubConfig {
  user: string;
  repo: string;
  token: string;
  branch?: string;
}

export interface AdminAuthRecord {
  nome: string;
  salt: string;
  hash: string;
  criadoEm: number;
}

export interface MonthMeta {
  index: number; // -1..12
  numeroLabel: string; // e.g., "01", "02"
  titulo: string;
  subtitulo: string;
  inicioIso: string;
  fimIso: string;
  dicaFoto: string;
}

export interface ToastNotice {
  id: string;
  texto: string;
  tipo: 'info' | 'sucesso' | 'erro';
}
