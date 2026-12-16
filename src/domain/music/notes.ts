/**
 * TUDO o que é musical vive neste arquivo: notas, dedilhados, níveis de lábio,
 * textos de instrução e nomes. Componentes e lógica apenas leem daqui.
 *
 * Regras:
 *  - A pauta é em CLAVE DE FÁ e mostra o SOM REAL (notação científica: Bb1, C2…).
 *  - Na banda o aluno usa nomes TRANSPOSTOS de Si♭ (a nota sem pistos, que soa Si♭1,
 *    chama-se "Dó"). Sempre exibimos o nome da banda em destaque + "soa X".
 *  - Pistos: 1, 2, 3. Lista vazia = livre (nenhum pisto).
 */

export type Valve = 1 | 2 | 3;
/** Dedilhado: pistos abaixados, em ordem crescente. `[]` = livre. */
export type Fingering = readonly Valve[];
export type LipLevel = 1 | 2 | 3 | 4 | 5;

/** Nome da banda (transposto, sem acidentes nesta extensão). */
export type BandName = 'Dó' | 'Ré' | 'Mi' | 'Fá' | 'Sol' | 'Lá' | 'Si';

// ---------------------------------------------------------------------------
// Nomes
// ---------------------------------------------------------------------------

const LETTER_PT: Record<string, string> = {
  C: 'Dó',
  D: 'Ré',
  E: 'Mi',
  F: 'Fá',
  G: 'Sol',
  A: 'Lá',
  B: 'Si',
};

/** 'Bb1' → 'Si♭1' · 'C2' → 'Dó2'. Aceita só notação científica (letra, b|#, oitava). */
export function formatSounding(note: string): string {
  const m = /^([A-G])([b#]?)(-?\d+)$/.exec(note);
  if (!m) throw new Error(`Nota inválida: ${note}`);
  const [, letter, acc, oct] = m;
  return `${LETTER_PT[letter!]}${acc === 'b' ? '♭' : acc === '#' ? '♯' : ''}${oct}`;
}

// ---------------------------------------------------------------------------
// Níveis de lábio (embocadura)
// ---------------------------------------------------------------------------

export interface LipInfo {
  label: string;
  description: string;
}

/** Textos do medidor de lábio. Nível 1 vem do protótipo; os demais são provisórios. */
export const LIP_LEVELS: Record<LipLevel, LipInfo> = {
  1: { label: 'Frouxo', description: 'Lábio relaxado, vibração lenta e larga. Não aperte.' },
  2: { label: 'Leve', description: 'Aperte só um pouco o lábio; a vibração fica um pouco mais rápida.' },
  3: { label: 'Médio', description: 'Aperte o lábio com firmeza moderada e mantenha o ar constante.' },
  4: { label: 'Firme', description: 'Aperte bastante o lábio; a vibração fica rápida e estreita.' },
  5: { label: 'Muito firme', description: 'Lábio bem apertado e ar rápido, sem tensionar o rosto.' },
};

// ---------------------------------------------------------------------------
// Escala guiada — as 8 notas do professor
// ---------------------------------------------------------------------------

export interface GuidedNote {
  /** 1–8 */
  n: number;
  /** Nome curto da banda (ex.: "Dó"). */
  band: BandName;
  /** Nome longo para títulos (ex.: "Dó grave", "Dó agudo"). */
  label: string;
  fingering: Fingering;
  /** Tensão do lábio, 1–5. */
  lip: LipLevel;
  /** Nível de lábio ainda não confirmado pelo professor. */
  provisional?: boolean;
  /** Texto exato da instrução do professor. */
  instruction: string;
  /** Som real, notação científica. */
  sounding: string;
  /** Nota desenhada na pauta (fá) — igual ao som real. */
  staff: string;
  /** Nome do arquivo de áudio (sem extensão). */
  file: string;
  /** Mostra o selo "AR RÁPIDO". */
  fastAir?: boolean;
}

export const GUIDED_SCALE: readonly GuidedNote[] = [
  { n: 1, band: 'Dó', label: 'Dó grave', fingering: [], lip: 1, instruction: 'Livre (lábio frouxo)', sounding: 'Bb1', staff: 'Bb1', file: 'Tuba.ff.Bb1' },
  { n: 2, band: 'Ré', label: 'Ré', fingering: [1, 3], lip: 2, provisional: true, instruction: 'Pistos 1 e 3', sounding: 'C2', staff: 'C2', file: 'Tuba.ff.C2' },
  { n: 3, band: 'Mi', label: 'Mi', fingering: [1, 2], lip: 2, provisional: true, instruction: 'Pistos 1 e 2', sounding: 'D2', staff: 'D2', file: 'Tuba.ff.D2' },
  { n: 4, band: 'Fá', label: 'Fá', fingering: [1], lip: 2, provisional: true, instruction: 'Pisto 1', sounding: 'Eb2', staff: 'Eb2', file: 'Tuba.ff.Eb2' },
  { n: 5, band: 'Sol', label: 'Sol', fingering: [], lip: 3, instruction: 'Livre (apertando o lábio)', sounding: 'F2', staff: 'F2', file: 'Tuba.ff.F2' },
  { n: 6, band: 'Lá', label: 'Lá', fingering: [1, 2], lip: 3, instruction: 'Pistos 1 e 2 (apertando o lábio rápido)', sounding: 'G2', staff: 'G2', file: 'Tuba.ff.G2' },
  { n: 7, band: 'Si', label: 'Si', fingering: [2], lip: 4, instruction: 'Pisto 2 (apertando muito o lábio)', sounding: 'A2', staff: 'A2', file: 'Tuba.ff.A2' },
  { n: 8, band: 'Dó', label: 'Dó agudo', fingering: [], lip: 5, instruction: 'Livre (apertando o lábio com saída de ar rápida)', sounding: 'Bb2', staff: 'Bb2', file: 'Tuba.ff.Bb2', fastAir: true },
];

/** Passos "Como tocar" (card preto da prática guiada). */
export const AIR_TEXT_NORMAL = 'Sopre ar quente e constante, como num “hôô”.';
export const AIR_TEXT_FAST = 'Sopre o ar rápido e firme, mantendo-o constante.';
export const HOLD_TEXT = 'Segure 4 tempos e respire antes da próxima nota.';
export const AIR_CHIP_NORMAL = 'AR: NORMAL E CONSTANTE';
export const AIR_CHIP_FAST = 'AR: RÁPIDO';

// ---------------------------------------------------------------------------
// Modo Leitura — extensão Fá1 a Si♭2
// ---------------------------------------------------------------------------

export interface ReadingNote {
  /** Som real, notação científica; também é a nota desenhada na pauta. */
  sounding: string;
  band: BandName;
  fingering: Fingering;
  file: string;
}

export const READING_NOTES: readonly ReadingNote[] = [
  { sounding: 'F1', band: 'Sol', fingering: [1, 3], file: 'Tuba.ff.F1' },
  { sounding: 'G1', band: 'Lá', fingering: [1, 2], file: 'Tuba.ff.G1' },
  { sounding: 'A1', band: 'Si', fingering: [2], file: 'Tuba.ff.A1' },
  { sounding: 'Bb1', band: 'Dó', fingering: [], file: 'Tuba.ff.Bb1' },
  { sounding: 'C2', band: 'Ré', fingering: [1, 3], file: 'Tuba.ff.C2' },
  { sounding: 'D2', band: 'Mi', fingering: [1, 2], file: 'Tuba.ff.D2' },
  { sounding: 'Eb2', band: 'Fá', fingering: [1], file: 'Tuba.ff.Eb2' },
  { sounding: 'F2', band: 'Sol', fingering: [], file: 'Tuba.ff.F2' },
  { sounding: 'G2', band: 'Lá', fingering: [1, 2], file: 'Tuba.ff.G2' },
  { sounding: 'A2', band: 'Si', fingering: [2], file: 'Tuba.ff.A2' },
  { sounding: 'Bb2', band: 'Dó', fingering: [], file: 'Tuba.ff.Bb2' },
];

/** Tamanho de uma sessão de leitura. */
export const READING_SESSION_LENGTH = 20;
export const READING_BPM = 72;
export const GUIDED_BPM = 60;
export const POINTS_PER_HIT = 10;

/** Todas as notas com áudio (união das duas listas), usadas pelo Sampler. */
export const SAMPLE_FILES: Record<string, string> = Object.fromEntries(
  READING_NOTES.map((n) => [n.sounding, n.file]),
);

/** Sons reais aceitos na pauta: o intervalo todo do instrumento nesta fase. */
export const RANGE = { low: 'F1', high: 'Bb2' } as const;
