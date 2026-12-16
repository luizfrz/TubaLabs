import { expect, test } from '@playwright/test';

for (const [label, nav] of [
  ['Praticar', 'Qual nota é esta?'],
  ['Embocadura', 'Monte a boca no espelho'],
  ['Escalas', 'Do Dó grave ao Dó agudo'],
  ['Dedilhados', /Dedilhados da tuba/],
  ['Progresso', 'Evolução por nota'],
] as const) {
  test(`tela ${label}: sem rolagem horizontal e só preto, branco e cinza`, async ({ page }) => {
    await page.goto('/');
    if (label !== 'Praticar') await page.getByRole('link', { name: label }).click();
    await expect(page.getByRole('heading', { level: 1, name: nav })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    // nenhuma cor fora de preto / branco / #6B6B6B (aceita transparências de preto e branco)
    const bad = await page.evaluate(() => {
      const ok = (c: string) => {
        const m = c.match(/rgba?\(([^)]+)\)/);
        if (!m) return true;
        const [r, g, b, a = '1'] = m[1]!.split(/[ ,/]+/).filter(Boolean);
        if (Number(a) === 0) return true;
        const rgb = [r, g, b].map(Number);
        const isBlack = rgb.every((x) => x === 0);
        const isWhite = rgb.every((x) => x === 255);
        const isMute = rgb[0] === 107 && rgb[1] === 107 && rgb[2] === 107;
        return isBlack || isWhite || isMute;
      };
      const seen = new Set<string>();
      for (const el of document.querySelectorAll('*')) {
        const cs = getComputedStyle(el);
        for (const p of ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor'] as const) {
          const v = cs[p];
          if (!ok(v)) seen.add(`${p}: ${v}`);
        }
      }
      return [...seen];
    });
    expect(bad).toEqual([]);
  });
}
