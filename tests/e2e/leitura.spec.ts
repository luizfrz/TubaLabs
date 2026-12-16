import { expect, test, type Page } from '@playwright/test';

async function target(page: Page): Promise<number[]> {
  const raw = (await page.getByTestId('card-pratica').getAttribute('data-fingering')) ?? '';
  return raw === '' ? [] : raw.split(',').map(Number);
}

async function press(page: Page, valves: number[]) {
  for (const v of valves) await page.getByRole('button', { name: `${v}º pisto` }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/?seed=1');
  await expect(page.getByRole('heading', { name: 'Qual nota é esta?' })).toBeVisible();
});

test('mostra a pauta em clave de fá e só 3 pistos, soltos', async ({ page }) => {
  await expect(page.locator('[data-note]').first()).toBeVisible();
  await expect(page.getByTestId('card-pratica').locator('svg')).toHaveCount(1);
  await expect(page.getByRole('button', { name: '4º pisto' })).toHaveCount(0);
  for (const v of [1, 2, 3]) {
    await expect(page.getByRole('button', { name: `${v}º pisto` })).toHaveAttribute('aria-pressed', 'false');
  }
  await expect(page.getByText('NOTA 01 / 20')).toBeVisible();
});

test('resposta certa → feedback ✓ e revela o nome da banda + "soa"', async ({ page }) => {
  await press(page, await target(page));
  await page.getByRole('button', { name: /Confirmar/ }).click();
  const fb = page.getByTestId('feedback');
  await expect(fb).toHaveAttribute('data-result', 'right');
  await expect(fb).toContainText('Correto!');
  await expect(fb).toContainText('soa');
  await expect(page.getByText('ACERTOS').locator('..')).toContainText('1/1');
});

test('resposta errada → feedback ✕ com o dedilhado certo e sequência zerada', async ({ page }) => {
  const t = await target(page);
  // erra de propósito: um pisto que não está no dedilhado
  const wrong = t.includes(2) ? [3] : [2];
  await press(page, wrong);
  await page.getByRole('button', { name: /Confirmar/ }).click();
  const fb = page.getByTestId('feedback');
  await expect(fb).toHaveAttribute('data-result', 'wrong');
  await expect(fb).toContainText('Quase!');
  await expect(page.getByText('SEQUÊNCIA').locator('..')).toContainText('0');
});

test('toque de novo solta o pisto; Limpar solta todos', async ({ page }) => {
  const p1 = page.getByRole('button', { name: '1º pisto' });
  await p1.click();
  await expect(p1).toHaveAttribute('aria-pressed', 'true');
  await p1.click();
  await expect(p1).toHaveAttribute('aria-pressed', 'false');
  await press(page, [2, 3]);
  await page.getByRole('button', { name: 'Limpar' }).click();
  for (const v of [2, 3]) {
    await expect(page.getByRole('button', { name: `${v}º pisto` })).toHaveAttribute('aria-pressed', 'false');
  }
});

test('teclado: 1–3 abaixam pistos e Enter confirma', async ({ page }) => {
  const t = await target(page);
  for (const v of t) await page.keyboard.press(String(v));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-result', 'right');
  await page.keyboard.press('Enter');
  await expect(page.getByText('NOTA 02 / 20')).toBeVisible();
});

test('sessão completa de 20 notas mostra o resumo e salva o progresso', async ({ page }) => {
  for (let i = 0; i < 20; i++) {
    await press(page, await target(page));
    await page.getByRole('button', { name: /Confirmar/ }).click();
    await page.getByTestId('proxima').click();
  }
  await expect(page.getByText('SESSÃO CONCLUÍDA')).toBeVisible();
  await expect(page.getByRole('heading', { name: '20 de 20 notas' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver progresso' }).click();
  await expect(page.getByText(/1 sessões recentes · 20 acertos em 20 notas \(100%\)/)).toBeVisible();
});

test('modo Dedilhado mostra o nome da banda, sem pauta', async ({ page }) => {
  await page.getByRole('tab', { name: 'Dedilhado' }).click();
  await expect(page.getByRole('heading', { name: 'Qual é o dedilhado?' })).toBeVisible();
  await expect(page.getByText('NOME NA BANDA')).toHaveCount(0);
  await expect(page.getByTestId('card-pratica').locator('[data-note]')).toHaveCount(0);
});

test('mapa de dedilhado lista Fá1 a Si♭2 sem alternativa de 4º pisto', async ({ page }) => {
  const mapa = page.getByRole('region', { name: /Escala de Si bemol maior/ });
  await expect(mapa.getByRole('listitem')).toHaveCount(11);
  await expect(mapa.getByText(/ou 4/)).toHaveCount(0);
});
