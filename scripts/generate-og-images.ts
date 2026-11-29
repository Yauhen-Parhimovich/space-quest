import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import process from 'node:process';
import { chromium } from '@playwright/test';

import { tokens } from '@shared/tokens';
import { loadContentBundle, Locale } from '@modules/content';

/** Рендерит Open Graph-карточки (1200×630) приложения Professional, по одной на локаль. */
const outputDir = new URL('../src/apps/professional/public/og/', import.meta.url);
const viewport = { width: 1200, height: 630 };
const require = createRequire(import.meta.url);
const fontSubsets = ['latin', 'cyrillic'];

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildFontFaces(): string {
  return fontSubsets
    .map((subset) => {
      const file = require.resolve(
        `@fontsource-variable/inter/files/inter-${subset}-wght-normal.woff2`,
      );
      const data = readFileSync(file).toString('base64');

      return `@font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,${data}) format('woff2'); }`;
    })
    .join('\n');
}

async function buildCard(locale: Locale, fontFaces: string): Promise<string> {
  const { profile } = await loadContentBundle(locale);
  const { color } = tokens;

  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<style>
${fontFaces}
* { box-sizing: border-box; margin: 0; }
body {
  display: flex; flex-direction: column; justify-content: space-between;
  width: ${viewport.width}px; height: ${viewport.height}px; padding: 72px 80px;
  font-family: Inter, sans-serif; color: ${color.text.base};
  background: radial-gradient(circle at 85% 15%, ${color.accent.strong}33, transparent 45%), ${color.bg.base};
  border-left: 12px solid ${color.accent.base};
}
.brand { font-size: 26px; font-weight: 600; letter-spacing: 0.24em; color: ${color.accent.base}; }
.name { font-size: 76px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; }
.role { margin-top: 16px; font-size: 34px; font-weight: 500; color: ${color.accent.soft}; }
.headline { max-width: 900px; font-size: 32px; line-height: 1.35; color: ${color.text.muted}; }
</style>
</head>
<body>
<p class="brand">DEV QUEST</p>
<div>
<h1 class="name">${escapeHtml(profile.name)}</h1>
<p class="role">${escapeHtml(profile.role)}</p>
</div>
<p class="headline">${escapeHtml(profile.headline)}</p>
</body>
</html>`;
}

mkdirSync(outputDir, { recursive: true });

const fontFaces = buildFontFaces();
const browser = await chromium.launch();

async function renderCard(locale: Locale): Promise<void> {
  const target = new URL(`${locale}.png`, outputDir);
  const page = await browser.newPage({ viewport });
  await page.setContent(await buildCard(locale, fontFaces));
  await page.evaluate(async () => document.fonts.ready);
  await page.screenshot({ path: target.pathname, type: 'png' });
  process.stdout.write(`og: wrote ${target.pathname}\n`);
}

await Promise.all(Object.values(Locale).map(renderCard));
await browser.close();
