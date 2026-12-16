import { describe, expect, it } from 'vitest';
import { MOUTH_SHAPES } from '../../src/domain/music/embouchure';
import { cents, noteFreq } from '../../src/domain/music/frequency';
import { GUIDED_SCALE, READING_NOTES } from '../../src/domain/music/notes';

/** Tabelas 3.2 e 3.3 da especificação: nome na banda, som real, Hz com A4 = 440. */
const TABLE = [
  ['Sol', 'F1', 43.65],
  ['Lá', 'G1', 49.0],
  ['Si', 'A1', 55.0],
  ['Dó', 'Bb1', 58.27],
  ['Ré', 'C2', 65.41],
  ['Mi', 'D2', 73.42],
  ['Fá', 'Eb2', 77.78],
  ['Sol', 'F2', 87.31],
  ['Lá', 'G2', 98.0],
  ['Si', 'A2', 110.0],
  ['Dó', 'Bb2', 116.54],
] as const;

describe('frequências', () => {
  it('cada nota: nome na banda, som real e Hz', () => {
    expect(READING_NOTES.map((n) => [n.band, n.sounding])).toEqual(TABLE.map(([band, note]) => [band, note]));
    for (const [, note, hz] of TABLE) {
      expect(noteFreq(note), note).toBeCloseTo(hz, 2);
      expect(noteFreq(note, 442), note).toBeCloseTo((hz * 442) / 440, 1);
    }
  });

  it('cents: 0 na nota, ±1200 na oitava', () => {
    expect(cents(58.27, 58.27)).toBe(0);
    expect(cents(116.54, 58.27)).toBeCloseTo(1200);
    expect(cents(58.27, 116.54)).toBeCloseTo(-1200);
  });
});

describe('dados de embocadura', () => {
  it('uma forma de boca por nota, fechando do grave ao agudo (tabela 3.5)', () => {
    expect(MOUTH_SHAPES).toHaveLength(GUIDED_SCALE.length);
    expect(MOUTH_SHAPES.map((m) => m.width)).toEqual([120, 106, 96, 88, 74, 64, 50, 38]);
    expect(MOUTH_SHAPES.map((m) => m.height)).toEqual([24, 20, 18, 16, 13, 11, 8, 6]);
    expect(MOUTH_SHAPES.map((m) => m.pressure)).toEqual([0, 2, 3, 4, 6, 7, 9, 11]);
    expect(MOUTH_SHAPES.map((m) => m.cycles)).toEqual([4, 5, 5, 6, 7, 8, 9, 11]);
    expect(MOUTH_SHAPES.map((m) => m.amplitude)).toEqual([3, 2.6, 2.4, 2.2, 1.8, 1.6, 1.3, 1]);
    expect(MOUTH_SHAPES.map((m) => m.air)).toEqual([0.3, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8, 1]);
  });

  it('só os lábios de Ré, Mi e Fá são provisórios', () => {
    expect(GUIDED_SCALE.filter((n) => n.provisional).map((n) => n.n)).toEqual([2, 3, 4]);
  });
});
