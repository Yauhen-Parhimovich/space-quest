import { expect, test } from '@playwright/test';

import { TEXTS, TEXTS_EN } from './professional.constants.ts';
import {
  formatPlural,
  getCaseLabel,
  getOrganization,
  getOrganizations,
  getPageTitle,
} from './professional.utils.ts';

const organizations = getOrganizations();

test.describe('professional experience', () => {
  test('lists roles newest first with the current one marked', async ({ page }) => {
    await page.goto('/experience');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getPageTitle(TEXTS.experience),
    );
    const roles = main.getByRole('article');
    await expect(roles).toHaveCount(organizations.length);
    await expect(roles.getByRole('heading', { level: 3 })).toHaveText(organizations);
    await expect(roles.first().getByText(TEXTS.experience.card.current)).toBeVisible();
    // Длительность считает приложение по периоду из контента: ноябрь 2021 — май 2022.
    await expect(
      roles.nth(2).getByText(formatPlural(TEXTS.experience.duration.months, 7)),
    ).toBeVisible();
  });

  test('shows the scope of authority only where it is confirmed', async ({ page }) => {
    await page.goto('/experience');
    const roles = page.getByRole('main').getByRole('article');
    const authority = TEXTS.experience.card.authority;

    await expect(roles.first().getByRole('heading', { name: authority })).toBeVisible();
    await expect(roles.nth(1).getByRole('heading', { name: authority })).toHaveCount(0);
  });

  test('links the current role to its cases', async ({ page }) => {
    await page.goto('/experience');
    const current = page.getByRole('article', { name: getOrganization('mindtech-development') });

    await current.getByRole('link', { name: getCaseLabel('api-independence') }).click();
    await expect(page).toHaveURL(/\/projects\/api-independence$/);
  });

  test('leads to the resume', async ({ page }) => {
    await page.goto('/experience');
    await page.getByRole('main').getByRole('link', { name: TEXTS.experience.resume }).click();

    await expect(page).toHaveURL(/\/resume$/);
  });

  test('renders in English', async ({ page }) => {
    await page.goto('/en/experience');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getPageTitle(TEXTS_EN.experience),
    );
    // Формат периода проверяется результатом, а не собирается из частей.
    await expect(main.getByText('December 2022 — present')).toBeVisible();
  });
});
