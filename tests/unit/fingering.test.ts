import { describe, expect, it } from 'vitest';
import { READING_NOTES } from '../../src/domain/music/notes';
import { fingeringLabel, fingeringPhrase, isCorrect, normalize } from '../../src/domain/music/fingering';

const note = (sounding: string) => READING_NOTES.find((n) => n.sounding === sounding)!;

describe('isCorrect', () => {
  it('aceita o dedilhado principal em qualquer ordem', () => {
    expect(isCorrect([3, 1], note('C2'))).toBe(true);
    expect(isCorrect([2, 1], note('D2'))).toBe(true);
  });

  it('livre só é correto sem nenhum pisto', () => {
    expect(isCorrect([], note('Bb1'))).toBe(true);
    expect(isCorrect([1], note('Bb1'))).toBe(false);
    expect(isCorrect([], note('Eb2'))).toBe(false);
  });

  it('a tuba tem 3 pistos: nenhuma nota pede outro', () => {
    for (const n of READING_NOTES) expect(n.fingering.every((v) => v <= 3), n.sounding).toBe(true);
  });

  it('rejeita dedilhados parciais ou com pisto a mais', () => {
    expect(isCorrect([1], note('C2'))).toBe(false);
    expect(isCorrect([1, 2, 3], note('C2'))).toBe(false);
    expect(isCorrect([2], note('G1'))).toBe(false);
  });
});

describe('formatação de dedilhado', () => {
  it('rótulos', () => {
    expect(fingeringLabel([])).toBe('Livre');
    expect(fingeringLabel([3, 1])).toBe('1 + 3');
  });
  it('frases', () => {
    expect(fingeringPhrase([])).toBe('Livre');
    expect(fingeringPhrase([2])).toBe('Pisto 2');
    expect(fingeringPhrase([1, 3])).toBe('Pistos 1 e 3');
    expect(fingeringPhrase([1, 2, 3])).toBe('Pistos 1, 2 e 3');
  });
  it('normalize ordena e remove repetidos', () => {
    expect(normalize([3, 1, 3, 2])).toEqual([1, 2, 3]);
  });
});
