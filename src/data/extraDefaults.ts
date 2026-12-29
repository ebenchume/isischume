import type { GrowthRecord, MilestoneItem, VaccineItem } from '../types/album';

/**
 * Real documented birth measurement provided by the user (25 de abril de 2026).
 * Subsequent monthly entries are added by the parents inside the app.
 */
export const DEFAULT_GROWTH_RECORDS: GrowthRecord[] = [
  {
    id: 'crescimento-2026-12-29',
    data: '2026-12-29',
    mes: 8,
    pesoGr: 7000,
    alturaCm: null,
    nota: 'Foi ao peso com a mamã · 7 kg e saudável',
  },
  {
    id: 'crescimento-nascimento',
    data: '2026-04-25',
    mes: 0,
    pesoGr: 3000,
    alturaCm: 50,
    nota: 'Nascimento · Hospital Provincial de Inhambane, às 13:20',
  },
];

/**
 * First-times milestone board. Only genuinely documented dates from the uploaded photos
 * are marked completed; future milestones stay open for parents to fill in.
 */
export const DEFAULT_MILESTONES: MilestoneItem[] = [
  {
    id: 'marco-chegada',
    titulo: 'Primeiro dia de vida',
    descricao: 'A chegada ao mundo no Hospital Provincial de Inhambane (3000 gr · 50 cm).',
    data: '2026-04-25',
    fotoId: 'curada-rn-primeiro-dia-capa',
    concluido: true,
  },
  {
    id: 'marco-sentada',
    titulo: 'Sentada sozinha pela primeira vez',
    descricao: 'Equilíbrio e curiosidade a descobrir o quintal.',
    data: '2026-10-03',
    fotoId: 'curada-m5-sentada-quintal',
    concluido: true,
  },
  {
    id: 'marco-capulana',
    titulo: 'Ensaio especial na capulana',
    descricao: 'Sorriso radiante envolta em dourado, azul e turquesa.',
    data: '2026-12-07',
    fotoId: 'curada-m7-capulana-sorriso',
    concluido: true,
  },
  {
    id: 'marco-praia',
    titulo: 'Primeiro passeio à beira-mar',
    descricao: 'A brisa suave e a areia dourada ao colo do papá.',
    data: '2026-12-20',
    fotoId: 'curada-m7-praia-capa',
    concluido: true,
  },
  {
    id: 'marco-natal',
    titulo: 'Primeiro Natal em família',
    descricao: 'Natal de 2026 com o avô Carlos Chume e toda a família.',
    data: '2026-12-24',
    fotoId: 'curada-m7-video-avo-carlos',
    concluido: true,
  },
  {
    id: 'marco-8meses',
    titulo: 'Oito meses de vida',
    descricao: 'Celebrados em pleno dia de Natal, sentada firme de vestido rosa «Mom’s Mini».',
    data: '2026-12-25',
    fotoId: 'curada-m8-vestido-rosa',
    concluido: true,
  },
  {
    id: 'marco-peso-7kg',
    titulo: 'Pesagem dos 7 kg',
    descricao: 'Foi ao peso no hospital com a mamã: 7 kg e cheia de saúde.',
    data: '2026-12-29',
    fotoId: 'curada-m8-29dez-peso-7kg',
    concluido: true,
  },
  {
    id: 'marco-dentinho',
    titulo: 'Primeiro dentinho',
    descricao: 'Registe a data e uma foto do primeiro sorriso com dentinho.',
    concluido: false,
  },
  {
    id: 'marco-palavra',
    titulo: 'Primeira palavra',
    descricao: 'Qual será a primeira palavrinha que a Isis vai dizer?',
    concluido: false,
  },
  {
    id: 'marco-passos',
    titulo: 'Primeiros passos sozinha',
    descricao: 'Um dos dias mais emocionantes do primeiro ano.',
    concluido: false,
  },
  {
    id: 'marco-aniversario',
    titulo: 'Primeiro aniversário',
    descricao: 'Celebrar um ano inteiro de luz em 25 de abril de 2027.',
    data: '2027-04-25',
    concluido: false,
  },
];

/**
 * Private admin-only first-year vaccination schedule reference (editable inside Admin panel).
 */
export const DEFAULT_VACCINES: VaccineItem[] = [
  { id: 'vac-bcg', nome: 'BCG (Tuberculose)', idadeAlvo: 'Ao nascer', tomada: false },
  { id: 'vac-polio0', nome: 'Pólio 0 (Oral)', idadeAlvo: 'Ao nascer', tomada: false },
  { id: 'vac-penta1', nome: 'Pentavalente 1 + Pólio 1 + PCV 1 + Rotavírus 1', idadeAlvo: '2 meses', tomada: false },
  { id: 'vac-penta2', nome: 'Pentavalente 2 + Pólio 2 + PCV 2 + Rotavírus 2', idadeAlvo: '3 meses', tomada: false },
  { id: 'vac-penta3', nome: 'Pentavalente 3 + Pólio 3 + PCV 3 + VIP', idadeAlvo: '4 meses', tomada: false },
  { id: 'vac-sarampo1', nome: 'Sarampo e Rubéola (1.ª dose)', idadeAlvo: '9 meses', tomada: false },
  { id: 'vac-vitamina', nome: 'Vitamina A', idadeAlvo: '6–12 meses', tomada: false },
];
