import type { MonthMeta } from '../types/album';

export const ISIS_BIRTH_YEAR = 2026;
export const ISIS_BIRTH_MONTH = 4; // Abril (1-indexed)
export const ISIS_BIRTH_DAY = 25;
export const ISIS_BIRTH_ISO = '2026-04-25';
export const ISIS_BIRTH_DATE = new Date(ISIS_BIRTH_YEAR, ISIS_BIRTH_MONTH - 1, ISIS_BIRTH_DAY);

const MONTH_NAMES_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export function getTodayIso(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export interface CalculatedAge {
  meses: number;
  dias: number;
  anos: number;
  mesesRestantes: number;
  texto: string;
  textoCurto: string;
}

/**
 * Exact age calculation matching the original album logic (born 25 April 2026).
 */
export function calcularIdade(iso: string): CalculatedAge {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return { meses: 0, dias: 0, anos: 0, mesesRestantes: 0, texto: '', textoCurto: '' };
  }
  const [a, m, d] = iso.split('-').map(Number);
  const f = new Date(a, m - 1, d);

  if (f < ISIS_BIRTH_DATE) {
    const diasAntes = Math.round((ISIS_BIRTH_DATE.getTime() - f.getTime()) / 86_400_000);
    return {
      meses: -1,
      dias: diasAntes,
      anos: 0,
      mesesRestantes: 0,
      texto: `Antes de nascer (${diasAntes} ${diasAntes === 1 ? 'dia' : 'dias'} antes)`,
      textoCurto: 'Antes de nascer',
    };
  }

  let meses = (a - ISIS_BIRTH_YEAR) * 12 + (m - ISIS_BIRTH_MONTH);
  if (d < ISIS_BIRTH_DAY) meses -= 1;

  const refDate = new Date(ISIS_BIRTH_YEAR, ISIS_BIRTH_MONTH - 1 + meses, ISIS_BIRTH_DAY);
  const dias = Math.max(0, Math.round((f.getTime() - refDate.getTime()) / 86_400_000));
  const anos = Math.floor(meses / 12);
  const mesesRestantes = meses % 12;

  const partes: string[] = [];
  if (anos > 0) partes.push(`${anos} ${anos > 1 ? 'anos' : 'ano'}`);
  if (mesesRestantes > 0) partes.push(`${mesesRestantes} ${mesesRestantes > 1 ? 'meses' : 'mês'}`);
  if (dias > 0) partes.push(`${dias} ${dias > 1 ? 'dias' : 'dia'}`);

  const texto = partes.join(', ') || 'Dia do nascimento';
  let textoCurto = 'Dia do nascimento';
  if (anos > 0 && mesesRestantes > 0) {
    textoCurto = `${anos}a ${mesesRestantes}m`;
  } else if (anos > 0) {
    textoCurto = `${anos} ${anos > 1 ? 'anos' : 'ano'}`;
  } else if (meses > 0) {
    textoCurto = `${meses} ${meses > 1 ? 'meses' : 'mês'}`;
  } else if (dias > 0) {
    textoCurto = `${dias} ${dias > 1 ? 'dias' : 'dia'}`;
  }

  return { meses, dias, anos, mesesRestantes, texto, textoCurto };
}

/**
 * Clamp a photo's month index into the first-year album range (-1..12).
 */
export function monthIndexFromDate(iso: string): number {
  const { meses } = calcularIdade(iso);
  if (meses < 0) return -1;
  if (meses > 12) return 12;
  return meses;
}

/**
 * Returns the next monthly milestone ("mesversário") countdown from today.
 */
export function getNextMesversario(todayIso: string = getTodayIso()): {
  proximoMes: number;
  dataIso: string;
  dataFormatada: string;
  diasRestantes: number;
  ehHoje: boolean;
} {
  const { meses } = calcularIdade(todayIso);
  const [a, m, d] = todayIso.split('-').map(Number);
  const hoje = new Date(a, m - 1, d);

  if (hoje < ISIS_BIRTH_DATE) {
    const diff = Math.round((ISIS_BIRTH_DATE.getTime() - hoje.getTime()) / 86_400_000);
    return {
      proximoMes: 0,
      dataIso: ISIS_BIRTH_ISO,
      dataFormatada: formatarDataExtenso(ISIS_BIRTH_ISO),
      diasRestantes: diff,
      ehHoje: diff === 0,
    };
  }

  const nextMonthIndex = meses + 1;
  const targetDate = new Date(ISIS_BIRTH_YEAR, ISIS_BIRTH_MONTH - 1 + nextMonthIndex, ISIS_BIRTH_DAY);
  const ehHoje = d === ISIS_BIRTH_DAY && hoje >= ISIS_BIRTH_DATE;
  const diasRestantes = ehHoje
    ? 0
    : Math.max(0, Math.round((targetDate.getTime() - hoje.getTime()) / 86_400_000));
  const targetIso = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;

  return {
    proximoMes: ehHoje ? meses : nextMonthIndex,
    dataIso: ehHoje ? todayIso : targetIso,
    dataFormatada: formatarDataExtenso(ehHoje ? todayIso : targetIso),
    diasRestantes,
    ehHoje,
  };
}

export function formatarDataCurta(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export function formatarDataExtenso(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MONTH_NAMES_PT[m - 1]} de ${a}`;
}

export function formatarDataDiaMes(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTH_SHORT_PT[m - 1]}`;
}

export function formatarDataRelativa(isoOrTimestamp: string | number): string {
  const date = new Date(isoOrTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} de ${MONTH_NAMES_PT[date.getMonth()]} de ${date.getFullYear()}`;
}

function addMonthsIso(offsetMonths: number, dayOffset = 0): string {
  const dt = new Date(ISIS_BIRTH_YEAR, ISIS_BIRTH_MONTH - 1 + offsetMonths, ISIS_BIRTH_DAY + dayOffset);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

const MONTH_TIPS: Record<number, { titulo: string; dica: string }> = {
  [-1]: {
    titulo: 'Antes de nascer',
    dica: 'A espera, a barriga, o quartinho preparado e o carinho antes da chegada.',
  },
  0: {
    titulo: 'Recém-nascida',
    dica: 'O primeiro encontro, as mãozinhas pequeninas e os primeiros dias em casa.',
  },
  1: {
    titulo: '1.º mês',
    dica: 'Os primeiros olhares atentos, bocejos longos e sonecas quentinhas.',
  },
  2: {
    titulo: '2.º mês',
    dica: 'Os primeiros sorrisos sociais e sons suaves durante o dia.',
  },
  3: {
    titulo: '3.º mês',
    dica: 'Cabeça mais firme, descoberta das próprias mãos e risadas curtas.',
  },
  4: {
    titulo: '4.º mês',
    dica: 'Gargalhadas, interesse pelas cores e primeiras brincadeiras no tapete.',
  },
  5: {
    titulo: '5.º mês',
    dica: 'Rolar de ladinho, alcançar brinquedos e muita curiosidade pelo mundo.',
  },
  6: {
    titulo: '6.º mês',
    dica: 'Metade do primeiro ano, sentar com apoio e novas descobertas.',
  },
  7: {
    titulo: '7.º mês',
    dica: 'Balbucios alegres, explorar texturas e expressões cada vez mais marcantes.',
  },
  8: {
    titulo: '8.º mês',
    dica: 'Sentar firme, imitar gestos e sorrir quando reconhece vozes queridas.',
  },
  9: {
    titulo: '9.º mês',
    dica: 'Novas aventuras pelo chão, gatinhar ou ensaiar os primeiros impulsos.',
  },
  10: {
    titulo: '10.º mês',
    dica: 'Bater palminhas, dar tchauzinho e descobrir cada cantinho da casa.',
  },
  11: {
    titulo: '11.º mês',
    dica: 'Ficar de pé apoiada e preparar o coração para o primeiro aniversário.',
  },
  12: {
    titulo: '1.º Ano',
    dica: 'Celebrar doze meses inteiros de luz, amor e crescimento da Isis.',
  },
};

export function getFirstYearMonths(): MonthMeta[] {
  const list: MonthMeta[] = [
    {
      index: -1,
      numeroLabel: '00',
      titulo: MONTH_TIPS[-1].titulo,
      subtitulo: 'Até 24 Abr 2026',
      inicioIso: '2025-07-01',
      fimIso: '2026-04-24',
      dicaFoto: MONTH_TIPS[-1].dica,
    },
  ];

  for (let m = 0; m <= 12; m += 1) {
    const start = addMonthsIso(m);
    const end = m === 12 ? addMonthsIso(13, -1) : addMonthsIso(m + 1, -1);
    const subtitulo =
      m === 12
        ? `A partir de ${formatarDataDiaMes(start)} 2027`
        : `${formatarDataDiaMes(start)} – ${formatarDataDiaMes(end)}`;

    list.push({
      index: m,
      numeroLabel: m === 0 ? 'RN' : String(m).padStart(2, '0'),
      titulo: MONTH_TIPS[m].titulo,
      subtitulo,
      inicioIso: start,
      fimIso: end,
      dicaFoto: MONTH_TIPS[m].dica,
    });
  }

  return list;
}

export function getMonthLabel(mesIndex: number): string {
  return MONTH_TIPS[mesIndex]?.titulo ?? `${mesIndex}.º mês`;
}
