import type { Page } from '@playwright/test';

import contentRu from '@modules/content/generated/ru.json' with { type: 'json' };

import { TEXTS } from './space.constants.ts';

/** Открывает слой челленджа миссии чипом в ряду слоёв. */
export async function openChallenge(page: Page, caseId: string): Promise<void> {
  await page.goto(`mission/${caseId}`, { waitUntil: 'networkidle' });
  await page
    .locator('.mission-screen__row')
    .getByRole('button', { name: TEXTS.mission.layers.challenge })
    .click();
}

/** Отвечает на челлендж компромиссом миссии `sourceId`; текст варианта — из контента. */
export async function chooseOption(page: Page, sourceId: string): Promise<void> {
  const study = contentRu.caseStudies.find((item) => item.id === sourceId);
  await page
    .locator('.mission-challenge')
    .getByRole('button', { name: study?.engineering.tradeoffs[0] ?? sourceId })
    .click();
}
