import { describe, expect, it } from 'vitest';
import { IMPLEMENTED_ROUTES, MOBILE_TABS, ROUTES, isImplemented } from '../../src/routes';

describe('routes', () => {
  it('as abas do celular são as 4 do Figma, na ordem', () => {
    expect(MOBILE_TABS.map((t) => t.label)).toEqual(['Início', 'Praticar', 'Afinador', 'História']);
  });

  it('só rotas conhecidas são marcadas como implementadas', () => {
    const known = Object.values(ROUTES);
    expect(IMPLEMENTED_ROUTES.every((r) => known.includes(r))).toBe(true);
  });

  it('telas ainda não construídas não são implementadas', () => {
    expect(isImplemented(ROUTES.reading)).toBe(true);
    expect(isImplemented(ROUTES.tuner)).toBe(false);
    expect(isImplemented(ROUTES.history)).toBe(false);
    expect(isImplemented(ROUTES.home)).toBe(false);
  });
});
