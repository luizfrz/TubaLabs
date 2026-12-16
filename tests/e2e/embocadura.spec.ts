import { expect, test } from '@playwright/test';

// câmera falsa do Chrome
test.use({
  permissions: ['camera'],
  launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] },
});

test('os passos trocam o texto e a nota troca a abertura', async ({ page }) => {
  await page.goto('/embocadura');
  await expect(page.getByRole('status')).toContainText('em “OO”');
  await page.getByRole('button', { name: /Não faça/ }).click();
  await expect(page.getByRole('status')).toContainText('Esmagar os lábios');

  await page.getByRole('button', { name: 'Nota 8: Dó agudo' }).click();
  await expect(page.getByTestId('boca-nota')).toContainText('apertando o lábio com saída de ar rápida');
  await expect(page.getByTestId('abertura')).toHaveAttribute('rx', '9.5');
});

test('o espelho liga a pedido e a câmera desliga ao sair da tela', async ({ page }) => {
  await page.goto('/embocadura');
  const video = page.getByLabel('Sua câmera, espelhada');
  expect(await video.evaluate((v: HTMLVideoElement) => v.srcObject)).toBeNull();

  await page.getByRole('button', { name: 'Ligar espelho' }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0);
  await video.evaluate((v: HTMLVideoElement) => {
    (window as unknown as { track: MediaStreamTrack }).track = (v.srcObject as MediaStream).getTracks()[0]!;
  });

  await page.getByRole('link', { name: 'Escalas' }).click();
  // a troca de tela não é instantânea: espera o desmonte
  await expect.poll(() => page.evaluate(() => (window as unknown as { track: MediaStreamTrack }).track.readyState)).toBe('ended');
});

test('câmera negada mostra o que fazer', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('negada', 'NotAllowedError'));
  });
  await page.goto('/embocadura');
  await page.getByRole('button', { name: 'Ligar espelho' }).click();
  await expect(page.getByRole('alert')).toContainText('Libere a permissão');
  await expect(page.getByRole('button', { name: 'Ligar espelho' })).toBeEnabled();
});
