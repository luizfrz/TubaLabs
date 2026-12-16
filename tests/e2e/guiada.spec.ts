import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Escalas' }).click();
  await expect(page.getByRole('heading', { name: 'Do Dó grave ao Dó agudo' })).toBeVisible();
});

test('nota 1: Dó livre, lábio frouxo, soa Si♭1', async ({ page }) => {
  await expect(page.getByText('NOTA 1 / 8')).toBeVisible();
  await expect(page.getByTestId('guiada-nome')).toHaveText('Dó');
  await expect(page.getByTestId('guiada-soa')).toHaveText('Na clave de fá soa Si♭1');
  await expect(page.getByTestId('guiada-labio')).toHaveText('Frouxo');
  await expect(page.getByText('PISTOS · NENHUM PRESSIONADO (LIVRE)')).toBeVisible();
  await expect(page.getByText('Tuba.ff.Bb1 · VSCO 2 CE')).toBeVisible();
  await expect(page.getByText('AR: NORMAL E CONSTANTE')).toBeVisible();
});

test('percorre as 8 notas com Próxima e confere pistos e lábio de cada uma', async ({ page }) => {
  const esperado = [
    ['Dó', '', 'Frouxo', 'Si♭1'],
    ['Ré', '1,3', 'Leve', 'Dó2'],
    ['Mi', '1,2', 'Leve', 'Ré2'],
    ['Fá', '1', 'Leve', 'Mi♭2'],
    ['Sol', '', 'Médio', 'Fá2'],
    ['Lá', '1,2', 'Médio', 'Sol2'],
    ['Si', '2', 'Firme', 'Lá2'],
    ['Dó', '', 'Muito firme', 'Si♭2'],
  ] as const;
  for (const [i, [nome, pistos, labio, soa]] of esperado.entries()) {
    await expect(page.getByText(`NOTA ${i + 1} / 8`)).toBeVisible();
    await expect(page.getByTestId('guiada-nome')).toHaveText(nome);
    await expect(page.getByTestId('guiada-pistos')).toHaveAttribute('data-fingering', pistos);
    await expect(page.getByTestId('guiada-labio')).toHaveText(labio);
    await expect(page.getByTestId('guiada-soa')).toHaveText(`Na clave de fá soa ${soa}`);
    if (i < 7) await page.getByTestId('guiada-proxima').click();
  }
  await expect(page.getByTestId('guiada-proxima')).toBeDisabled();
  await expect(page.getByText('AR: RÁPIDO')).toBeVisible();
});

test('só a nota 8 tem o selo AR RÁPIDO, e as 8 notas aparecem com o texto exato do professor', async ({ page }) => {
  await expect(page.getByText('AR RÁPIDO', { exact: true })).toHaveCount(1);
  for (const txt of [
    'Livre (lábio frouxo)',
    'Pistos 1 e 3',
    'Pisto 2 (apertando muito o lábio)',
    'Livre (apertando o lábio com saída de ar rápida)',
  ]) {
    await expect(page.getByText(txt, { exact: true }).first()).toBeVisible();
  }
});

test('Anterior volta e a sequência lateral navega', async ({ page }) => {
  await page.getByRole('button', { name: /Próxima: Ré/ }).click();
  await expect(page.getByTestId('guiada-nome')).toHaveText('Ré');
  await page.getByRole('button', { name: /Anterior/ }).click();
  await expect(page.getByTestId('guiada-nome')).toHaveText('Dó');
  await page.getByRole('region', { name: 'Sequência' }).getByRole('button', { name: /Si/ }).first().click();
  await expect(page.getByText('NOTA 7 / 8')).toBeVisible();
});

test('lembra a nota atual depois de recarregar (Dexie)', async ({ page }) => {
  await page.getByRole('button', { name: /Próxima: Ré/ }).click();
  await page.getByTestId('guiada-proxima').click();
  await expect(page.getByTestId('guiada-nome')).toHaveText('Mi');
  await page.waitForTimeout(300);
  await page.reload();
  await page.getByRole('link', { name: 'Escalas' }).click();
  await expect(page.getByTestId('guiada-nome')).toHaveText('Mi');
});
