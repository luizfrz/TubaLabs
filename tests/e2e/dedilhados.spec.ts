import { expect, test } from '@playwright/test';

test('nota só começa depois que a anterior termina', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Dedilhados' }).click();
  const active = page.locator('[data-active="true"]');

  await page.getByRole('button', { name: /^Dó, soa Si♭1/ }).click();
  await page.getByRole('button', { name: /^Ré, soa Dó2/ }).click();
  await page.keyboard.press('1');
  await page.waitForTimeout(300);
  await expect(active).toHaveAttribute('aria-label', /^Dó, soa Si♭1/);

  await page.waitForTimeout(2000); // 1 tempo + soltura
  await page.keyboard.down('1');
  await page.keyboard.down('2');
  await page.waitForTimeout(300);
  await expect(active).toHaveAttribute('aria-label', /^Mi,/);
});
