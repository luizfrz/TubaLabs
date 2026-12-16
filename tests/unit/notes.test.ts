import { Note } from 'tonal';
import { describe, expect, it } from 'vitest';
import {
  GUIDED_SCALE,
  LIP_LEVELS,
  READING_NOTES,
  SAMPLE_FILES,
  formatSounding,
  type BandName,
} from '../../src/domain/music/notes';

const BAND_PT: Record<string, BandName> = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };

describe('dados da escala guiada', () => {
  it('tem as 8 notas do professor na ordem certa', () => {
    expect(GUIDED_SCALE.map((n) => [n.band, n.fingering.join('+') || 'livre', n.lip, n.sounding])).toEqual([
      ['Dó', 'livre', 1, 'Bb1'],
      ['Ré', '1+3', 2, 'C2'],
      ['Mi', '1+2', 2, 'D2'],
      ['Fá', '1', 2, 'Eb2'],
      ['Sol', 'livre', 3, 'F2'],
      ['Lá', '1+2', 3, 'G2'],
      ['Si', '2', 4, 'A2'],
      ['Dó', 'livre', 5, 'Bb2'],
    ]);
  });

  it('usa os textos de instrução exatos', () => {
    expect(GUIDED_SCALE.map((n) => n.instruction)).toEqual([
      'Livre (lábio frouxo)',
      'Pistos 1 e 3',
      'Pistos 1 e 2',
      'Pisto 1',
      'Livre (apertando o lábio)',
      'Pistos 1 e 2 (apertando o lábio rápido)',
      'Pisto 2 (apertando muito o lábio)',
      'Livre (apertando o lábio com saída de ar rápida)',
    ]);
  });

  it('só a nota 8 tem o selo AR RÁPIDO', () => {
    expect(GUIDED_SCALE.filter((n) => n.fastAir).map((n) => n.n)).toEqual([8]);
  });

  it('pauta = som real e o arquivo bate com a nota', () => {
    for (const n of GUIDED_SCALE) {
      expect(n.staff).toBe(n.sounding);
      expect(n.file).toBe(`Tuba.ff.${n.sounding}`);
      expect(LIP_LEVELS[n.lip]).toBeDefined();
    }
  });
});

describe('transposição de Si♭: nome da banda = som real + 2ª maior', () => {
  it('escala guiada', () => {
    for (const n of GUIDED_SCALE) {
      const band = Note.transpose(n.sounding, '2M');
      expect(BAND_PT[Note.get(band).letter], n.sounding).toBe(n.band);
    }
  });
  it('modo leitura', () => {
    for (const n of READING_NOTES) {
      const band = Note.transpose(n.sounding, '2M');
      expect(Note.get(band).acc, n.sounding).toBe('');
      expect(BAND_PT[Note.get(band).letter], n.sounding).toBe(n.band);
    }
  });
});

describe('modo leitura', () => {
  it('cobre Fá1 a Si♭2 em ordem crescente, sem repetir', () => {
    const midi = READING_NOTES.map((n) => Note.midi(n.sounding)!);
    expect(READING_NOTES[0]!.sounding).toBe('F1');
    expect(READING_NOTES.at(-1)!.sounding).toBe('Bb2');
    expect(READING_NOTES).toHaveLength(11);
    expect([...midi].sort((a, b) => a - b)).toEqual(midi);
    expect(new Set(midi).size).toBe(midi.length);
  });

  it('todas as notas têm arquivo de áudio no mapa do Sampler', () => {
    for (const n of READING_NOTES) expect(SAMPLE_FILES[n.sounding]).toBe(n.file);
    // as 8 notas guiadas estão dentro da extensão do modo leitura
    for (const g of GUIDED_SCALE) expect(SAMPLE_FILES[g.sounding]).toBeDefined();
  });

  it('as frequências (tonal) batem com a tuba afinada em A=440', () => {
    expect(Note.freq('Bb1')).toBeCloseTo(58.27, 1);
    expect(Note.freq('Bb2')).toBeCloseTo(116.54, 1);
  });
});

describe('formatSounding', () => {
  it('escreve em português com ♭', () => {
    expect(formatSounding('Bb1')).toBe('Si♭1');
    expect(formatSounding('C2')).toBe('Dó2');
    expect(formatSounding('Eb2')).toBe('Mi♭2');
    expect(formatSounding('F#2')).toBe('Fá♯2');
  });
  it('rejeita lixo', () => {
    expect(() => formatSounding('H9')).toThrow();
  });
});
