import { Note } from 'tonal';

export const DEFAULT_A4 = 440;

/** Frequência (Hz) de uma nota em som real, ex.: "Bb1". */
export function noteFreq(note: string, a4 = DEFAULT_A4): number {
  const midi = Note.midi(note);
  if (midi == null) throw new Error(`Nota inválida: ${note}`);
  return a4 * 2 ** ((midi - 69) / 12);
}

/** Desvio em cents: positivo = alto, negativo = baixo. */
export function cents(measured: number, target: number): number {
  return 1200 * Math.log2(measured / target);
}
