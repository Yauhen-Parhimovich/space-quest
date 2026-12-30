import { expect, test } from '@playwright/test';

import { CONTENT, TEXTS, TEXTS_EN } from './professional.constants.ts';
import { getPageTitle } from './professional.utils.ts';

test.describe('professional about', () => {
  test('shows what I do, how I work and the role I look for', async ({ page }) => {
    await page.goto('/about');
    const main = page.getByRole('main');
    const { what, how, role } = TEXTS.about;

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getPageTitle(TEXTS.about));
    await expect(main.getByRole('heading', { level: 2 })).toHaveText([
      what.title,
      how.title,
      role.title,
    ]);
    await expect(main.getByRole('region', { name: what.title })).toContainText(
      CONTENT.profile.summary,
    );
    await expect(main.getByRole('region', { name: how.title }).getByRole('listitem')).toHaveText(
      how.items,
    );
    const roleSection = main.getByRole('region', { name: role.title });
    await expect(roleSection.getByRole('listitem')).toHaveText(role.items);
    await expect(roleSection).toContainText(CONTENT.profile.location);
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
