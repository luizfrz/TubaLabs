import { describe, expect, it } from 'vitest';
import { drawQueue, mulberry32, seedFromUrl } from '../../src/lib/rng';
import { ledgerLinesBelow, staffPlace } from '../../src/domain/music/staff';

describe('posição na clave de fá', () => {
  it('linhas e espaços dentro da pauta', () => {
    expect(staffPlace('G2')).toBe('1ª linha');
    expect(staffPlace('A2')).toBe('1º espaço');
    expect(staffPlace('Bb2')).toBe('2ª linha');
  });

  it('linhas suplementares inferiores', () => {
    expect(staffPlace('E2')).toBe('1ª linha suplementar inferior');
    expect(staffPlace('C2')).toBe('2ª linha suplementar inferior');
    expect(staffPlace('A1')).toBe('3ª linha suplementar inferior');
    expect(staffPlace('F1')).toBe('4ª linha suplementar inferior');
  });

  it('espaços abaixo da pauta', () => {
    expect(staffPlace('F2')).toBe('espaço abaixo da pauta');
    expect(staffPlace('Eb2')).toBe('1ª linha suplementar inferior'); // Mi♭ fica na linha do Mi
    expect(staffPlace('D2')).toBe('espaço abaixo da 1ª linha suplementar');
  });

  it('conta linhas suplementares', () => {
    expect(ledgerLinesBelow('F1')).toBe(4);
    expect(ledgerLinesBelow('C2')).toBe(2);
    expect(ledgerLinesBelow('G2')).toBe(0);
    expect(ledgerLinesBelow('Bb2')).toBe(0);
  });
});

describe('sorteio', () => {
  it('é determinístico com seed e nunca repete a nota em sequência', () => {
    const a = drawQueue(11, 200, mulberry32(7));
    const b = drawQueue(11, 200, mulberry32(7));
    expect(a).toEqual(b);
    for (let i = 1; i < a.length; i++) expect(a[i]).not.toBe(a[i - 1]);
    expect(Math.max(...a)).toBeLessThan(11);
  });

  it('lê ?seed= da URL', () => {
    expect(seedFromUrl('?seed=42')).toBe(42);
    expect(seedFromUrl('?x=1')).toBeNull();
    expect(seedFromUrl('?seed=abc')).toBeNull();
  });
});
