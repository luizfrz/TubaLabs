import { expect, test } from '@playwright/test';

test('manifesto instalável', async ({ request }) => {
  const res = await request.get('/manifest.webmanifest');
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m.short_name).toBe('TUBA·LAB');
  expect(m.display).toBe('standalone');
  expect(m.theme_color).toBe('#000000');
  const sizes = m.icons.map((i: { sizes: string }) => i.sizes);
  expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
  for (const icon of m.icons) expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
});

test('funciona offline, incluindo os áudios', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // espera o precache terminar (o SW assume o controle)
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Qual nota é esta?' })).toBeVisible();

  const status = await page.evaluate(async () => {
    const out: Record<string, number> = {};
    for (const f of ['Tuba.ff.Bb1.mp3', 'Tuba.ff.Bb1.ogg', 'Tuba.ff.F1.mp3', 'Tuba.ff.Bb2.ogg']) {
      out[f] = (await fetch(`/audio/${f}`)).status;
    }
    return out;
  });
  expect(status).toEqual({
    'Tuba.ff.Bb1.mp3': 200,
    'Tuba.ff.Bb1.ogg': 200,
    'Tuba.ff.F1.mp3': 200,
    'Tuba.ff.Bb2.ogg': 200,
  });

  // a prática segue funcionando sem rede
  await page.getByRole('link', { name: 'Escalas' }).click();
  await expect(page.getByTestId('guiada-nome')).toHaveText('Dó');
});
