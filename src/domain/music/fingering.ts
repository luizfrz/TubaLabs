import type { Fingering, ReadingNote, Valve } from './notes';

export const VALVES: readonly Valve[] = [1, 2, 3];

/** Normaliza para ordem crescente, sem repetições. */
export function normalize(valves: Iterable<Valve>): Valve[] {
  return [...new Set(valves)].sort((a, b) => a - b);
}

export function sameFingering(a: Fingering, b: Fingering): boolean {
  const x = normalize(a);
  const y = normalize(b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
}

/** `pressed` é a resposta do aluno. Vazio só é correto se a nota for livre. */
export function isCorrect(pressed: Iterable<Valve>, note: Pick<ReadingNote, 'fingering'>): boolean {
  return sameFingering(normalize(pressed), note.fingering);
}

/** "1 + 3", "Livre" */
export function fingeringLabel(f: Fingering): string {
  return f.length === 0 ? 'Livre' : normalize(f).join(' + ');
}

/** "Pistos 1 e 3", "Pisto 2", "Livre" (frase para instruções). */
export function fingeringPhrase(f: Fingering): string {
  const v = normalize(f);
  if (v.length === 0) return 'Livre';
  if (v.length === 1) return `Pisto ${v[0]}`;
  return `Pistos ${v.slice(0, -1).join(', ')} e ${v[v.length - 1]}`;
}
