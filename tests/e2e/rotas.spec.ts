import { expect, test } from '@playwright/test';

test('cada tela tem endereço próprio e sobrevive a recarregar', async ({ page }) => {
  await page.goto('/escala');
  await expect(page.getByRole('heading', { level: 1, name: 'Do Dó grave ao Dó agudo' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Escalas' })).toHaveAttribute('aria-current', 'page');
  await page.goto('/nao-existe');
  await expect(page).toHaveURL(/\/leitura$/);
});

test('Enter em um link focado navega, sem confirmar a resposta', async ({ page }) => {
  await page.goto('/leitura');
  await page.getByRole('link', { name: 'Escalas' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/escala$/);
});
