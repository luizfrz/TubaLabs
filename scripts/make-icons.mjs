import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const dir = new URL('../public/icons/', import.meta.url);
const jobs = [
  ['icon.svg', 'icon-192.png', 192],
  ['icon.svg', 'icon-512.png', 512],
  ['icon-maskable.svg', 'icon-maskable-512.png', 512],
];

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [src, out, size] of jobs) {
    const svg = await readFile(new URL(src, dir), 'utf8');
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(
      `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
    );
    await writeFile(new URL(out, dir), await page.screenshot({ omitBackground: true, type: 'png' }));
    await page.close();
    console.log('✓', out);
  }
} finally {
  await browser.close();
}
