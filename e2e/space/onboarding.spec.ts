import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { FIRST_VISIT_STATE, TEXTS } from './space.constants.ts';

const texts = TEXTS.onboarding;

// Знакомство (10.S1): первый визит на карту — остальные сценарии идут с уже закрытой карточкой.
test.use({ storageState: FIRST_VISIT_STATE });

test('the first visit shows the card with focus inside, a repeated one does not', async ({
  page,
}) => {
  await page.goto('./');
  const card = page.getByRole('dialog', { name: texts.title });
  await expect(card).toBeVisible();
  await expect(card.getByRole('heading', { name: texts.title })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(card).toBeHidden();
  await expect(
    page
      .getByRole('region', { name: TEXTS.galaxy.sectorsTitle })
      .getByRole('button', { name: 'FORGE' }),
  ).toBeFocused();
  await expect(page.getByText(texts.hint)).toBeVisible();

  await page.getByRole('button', { name: texts.hintClose }).click();
  await expect(page.getByText(texts.hint)).toBeHidden();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.galaxy.title);
  await expect(card).toBeHidden();
  await expect(page.getByText(texts.hint)).toBeHidden();
});

test('the quick route marks the next system until all three points are done', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: texts.start }).click();

  const systems = page.getByRole('region', { name: TEXTS.galaxy.sectorsTitle });
  const tracker = page.getByRole('region', { name: texts.routeTitle });
  await expect(systems.getByRole('button', { name: `FORGE ${texts.next} · 1/3` })).toBeVisible();

  // Название следующей точки ведёт прямо на её экран.
  await tracker.getByRole('link').click();
  await expect(page).toHaveURL(/\/mission\/G-01$/);
  await page.goto('./');
  await expect(systems.getByRole('button', { name: `ASTERION ${texts.next} · 2/3` })).toBeVisible();

  await tracker.getByRole('link').click();
  await expect(page).toHaveURL(/\/station\/lab\/L01$/);
  await page.goto('./');
  await tracker.getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('RELAY');

  await page.goto('./');
  await expect(tracker).toContainText(texts.completed);
  await tracker.getByRole('button', { name: texts.completedClose }).click();
  await expect(tracker).toBeHidden();
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`the card, the hint and the tracker have no a11y violations at ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']);
    await page.goto('./', { waitUntil: 'networkidle' });
    await expect(page.getByRole('dialog', { name: texts.title })).toBeVisible();
    expect((await axe.analyze()).violations).toEqual([]);

    await page.getByRole('button', { name: texts.explore }).click();
    await expect(page.getByText(texts.hint)).toBeVisible();
    expect((await axe.analyze()).violations).toEqual([]);

    await page.goto('./?intro=1', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: texts.start }).click();
    await expect(page.getByRole('region', { name: texts.routeTitle })).toBeVisible();
    expect((await axe.analyze()).violations).toEqual([]);
  });
}

test('the route tracker stays above the tab bar on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.getByRole('button', { name: texts.start }).click();

  const tracker = await page.getByRole('region', { name: texts.routeTitle }).boundingBox();
  const navigation = await page.getByRole('navigation', { name: TEXTS.navLabel }).boundingBox();
  if (tracker === null || navigation === null) {
    throw new Error('Route tracker or navigation is missing');
  }
  expect(tracker.y + tracker.height).toBeLessThanOrEqual(navigation.y);
});
