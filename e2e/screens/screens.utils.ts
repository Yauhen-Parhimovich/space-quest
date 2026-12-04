/// <reference lib="dom" />

import type { Page } from '@playwright/test';

/** Текст, который зависит от даты сборки: стаж, длительности, год в подвале. */
const buildDateSelectors = [
  '.app-footer__start',
  '.home-highlights__item:first-child .home-highlights__value',
  '.experience-card__meta .dq-meta',
];

/** Открывает экран и ждёт шрифтов; текст от даты сборки заменяет постоянным. */
export async function openScreen(page: Page, path: string): Promise<void> {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  await page.evaluate(async (selectors) => {
    await document.fonts.ready;
    for (const element of document.querySelectorAll(selectors.join(','))) {
      element.textContent = '0000';
    }
  }, buildDateSelectors);
}

/** Имя снимка из пути: `/projects/barry#explore` → `projects-barry-explore`. */
export function getScreenName(path: string): string {
  const name = path.replaceAll(/[^a-z0-9]+/gi, '-').replaceAll(/^-|-$/g, '');
  return name === '' ? 'home' : name;
}
