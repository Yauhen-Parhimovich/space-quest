import { expect, test } from '@playwright/test';

import { FIRST_VISIT_STATE, TEXTS } from '../space/space.constants.ts';
import {
  chooseOption,
  getCodeLine,
  openChallenge,
  setChallengeSeed,
} from '../space/space.utils.ts';
import { getScreenName, openScreen } from './screens.utils.ts';

/** Экраны каркаса по одному на тип; baseURL уже указывает на `/space/`. */
const routes = [
  '',
  'sector/forge',
  'sector/relay',
  'sector/echo',
  ...['G-01', 'G-02', 'G-03', 'G-04', 'G-05', 'G-06', 'H-01', 'H-02', 'H-03', 'H-04'].map(
    (id) => `mission/${id}`,
  ),
  'station',
  'station/engineering',
  'station/creative',
  'station/lab/L01',
  'terminal',
  'journal',
  'journal/summary',
  'ship',
  'architecture',
  'lost/signal',
];

for (const route of routes) {
  test(`space /${route}`, async ({ page }) => {
    await openScreen(page, route);
    await expect(page).toHaveScreenshot(`${getScreenName(route)}.png`, { fullPage: true });
  });
}

// Лист «Ещё» таб-бара (10.S6): кнопка видна только на телефоне.
test('space more sheet', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'таб-бар есть только на телефоне');
  await openScreen(page, 'station');
  await page.getByRole('button', { name: TEXTS.more.title }).click();
  await expect(page.getByRole('dialog', { name: TEXTS.more.title })).toBeVisible();
  await expect(page).toHaveScreenshot('more-sheet.png');
});

// Разбор челленджа (10.S3): неверный ответ, затем верный.
test('space mission debrief', async ({ page }) => {
  await setChallengeSeed(page, 1);
  await openChallenge(page, 'G-01');
  await chooseOption(page, 'G-02');
  await expect(page).toHaveScreenshot('mission-debrief-wrong.png', { fullPage: true });
  await chooseOption(page, 'G-01');
  await expect(page).toHaveScreenshot('mission-debrief-passed.png', { fullPage: true });
});

// Челлендж «расставьте шаги» (10.S4b): список и неверная проверка.
test('space mission steps', async ({ page }) => {
  await setChallengeSeed(page, 1);
  await openChallenge(page, 'G-04');
  await expect(page).toHaveScreenshot('mission-steps.png', { fullPage: true });
  await page.getByRole('button', { name: TEXTS.mission.challenge.order.check }).click();
  await expect(page).toHaveScreenshot('mission-steps-wrong.png', { fullPage: true });
});

// Челлендж «найдите нарушение» (10.S4c): фрагмент, неверная строка и разбор.
test('space mission violation', async ({ page }) => {
  await openChallenge(page, 'G-03');
  await expect(page).toHaveScreenshot('mission-violation.png', { fullPage: true });
  await getCodeLine(page, 'G-03', false).click();
  await expect(page).toHaveScreenshot('mission-violation-wrong.png', { fullPage: true });
  await getCodeLine(page, 'G-03', true).click();
  await expect(page).toHaveScreenshot('mission-violation-passed.png', { fullPage: true });
});

// Знакомство (10.S1): карточка первого визита, подсказка и карта с начатым маршрутом.
test.describe('first visit', () => {
  test.use({ storageState: FIRST_VISIT_STATE });

  test('space intro card', async ({ page }) => {
    await openScreen(page, '');
    await expect(page).toHaveScreenshot('intro-card.png');
  });

  test('space first action hint', async ({ page }) => {
    await openScreen(page, '');
    await page.getByRole('button', { name: TEXTS.onboarding.explore }).click();
    await expect(page).toHaveScreenshot('intro-hint.png', { fullPage: true });
  });

  test('space quick route', async ({ page }) => {
    await openScreen(page, '');
    await page.getByRole('button', { name: TEXTS.onboarding.start }).click();
    await expect(page).toHaveScreenshot('intro-route.png', { fullPage: true });
  });
});
