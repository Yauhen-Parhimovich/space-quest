import type { Page } from '@playwright/test';

import contentRu from '@modules/content/generated/ru.json' with { type: 'json' };
import { CHALLENGE_SEED_KEY } from '@apps/space/challenge/challenge.constants.ts';

import { TEXTS } from './space.constants.ts';

/** Зерно сессии для снимков: набор и порядок вариантов челленджа всегда одинаковы. */
export async function setChallengeSeed(page: Page, seed: number): Promise<void> {
  await page.addInitScript(([key, value]) => sessionStorage.setItem(key, value), [
    CHALLENGE_SEED_KEY,
    `${seed}`,
  ] as const);
}

/** Открывает слой челленджа миссии чипом в ряду слоёв. */
export async function openChallenge(page: Page, caseId: string): Promise<void> {
  await page.goto(`mission/${caseId}`, { waitUntil: 'networkidle' });
  await page
    .locator('.mission-screen__row')
    .getByRole('button', { name: TEXTS.mission.layers.challenge })
    .click();
}

/** Отвечает на челлендж компромиссом миссии `sourceId`: какой из них показан, решает зерно. */
export async function chooseOption(page: Page, sourceId: string): Promise<void> {
  const study = contentRu.caseStudies.find((item) => item.id === sourceId);
  const challenge = page.locator('.mission-challenge');
  const [first = sourceId, ...rest] = study?.engineering.tradeoffs ?? [];
  let option = challenge.getByRole('button', { name: first, exact: true });
  for (const text of rest) {
    option = option.or(challenge.getByRole('button', { name: text, exact: true }));
  }
  await option.click();
}
