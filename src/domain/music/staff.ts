/** Posição de uma nota na clave de fá, em passos diatônicos. */

const LETTER_INDEX: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

/** Passo diatônico absoluto (C0 = 0). */
export function diatonicStep(note: string): number {
  const m = /^([A-G])([b#]?)(-?\d+)$/.exec(note);
  if (!m) throw new Error(`Nota inválida: ${note}`);
  return Number(m[3]) * 7 + LETTER_INDEX[m[1]!]!;
}

/** Linha de baixo da clave de fá: Sol2. */
const BOTTOM_LINE = diatonicStep('G2');
const FEM = ['', '1ª', '2ª', '3ª', '4ª', '5ª'];
const MASC = ['', '1º', '2º', '3º', '4º'];

/** Descrição da posição na pauta (ex.: "2ª linha suplementar inferior", "1º espaço"). */
export function staffPlace(note: string): string {
  const up = diatonicStep(note) - BOTTOM_LINE; // 0 = 1ª linha; positivo = acima
  if (up > 8) return 'acima da pauta';
  if (up >= 0) return up % 2 === 0 ? `${FEM[up / 2 + 1]} linha` : `${MASC[(up + 1) / 2]} espaço`;
  const below = -up; // 1 = espaço abaixo da pauta; 2 = 1ª linha suplementar…
  if (below % 2 === 0) return `${below / 2}ª linha suplementar inferior`;
  return below === 1 ? 'espaço abaixo da pauta' : `espaço abaixo da ${(below - 1) / 2}ª linha suplementar`;
}

/** Quantas linhas suplementares abaixo da pauta a nota exige. */
export function ledgerLinesBelow(note: string): number {
  const below = BOTTOM_LINE - diatonicStep(note);
  return below > 0 ? Math.floor(below / 2) : 0;
}
