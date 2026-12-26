import { expect, test } from '@playwright/test';

import { CONTENT, TEXTS, TEXTS_EN } from './professional.constants.ts';
import { getCompetencyLabel, getPageTitle } from './professional.utils.ts';

test.describe('professional about', () => {
  test('shows the profile, principles and honest growth areas', async ({ page }) => {
    await page.goto('/about');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getPageTitle(TEXTS.about));
    await expect(main.getByRole('heading', { level: 2, name: CONTENT.profile.name })).toBeVisible();
    await expect(
      main.getByRole('region', { name: TEXTS.about.principles.title }).getByRole('listitem'),
    ).toHaveCount(5);
    await expect(
      main
        .getByRole('region', { name: TEXTS.about.growth.title })
        .getByText(getCompetencyLabel('testing')),
    ).toBeVisible();
  });

  test('leads to the contact page', async ({ page }) => {
    await page.goto('/about');
    await page.getByRole('main').getByRole('link', { name: TEXTS.about.contact }).click();

    await expect(page).toHaveURL(/\/contact$/);
  });

  test('renders in English', async ({ page }) => {
    await page.goto('/en/about');

    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
      getPageTitle(TEXTS_EN.about),
    );
  });
});
