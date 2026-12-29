import { expect, test } from '@playwright/test';

import { CONTENT, TEXTS, TEXTS_EN } from './professional.constants.ts';

test.describe('professional home', () => {
  test('shows every home section with links to the full sections', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    const titles = [
      TEXTS.home.featured.title,
      TEXTS.home.principles.title,
      TEXTS.home.expertise.title,
      TEXTS.home.career.title,
    ];
    await Promise.all(
      titles.map((title) =>
        expect(main.getByRole('heading', { level: 2, name: title })).toBeVisible(),
      ),
    );
    await expect(main.getByRole('link', { name: TEXTS.home.principles.more })).toHaveAttribute(
      'href',
      '/expertise',
    );
    await expect(main.getByRole('link', { name: TEXTS.home.career.more })).toHaveAttribute(
      'href',
      '/experience',
    );
  });

  test('shows the space portal', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: TEXTS.home.portal.title })).toBeVisible();
    await expect(page.getByRole('link', { name: TEXTS.home.portal.cta })).toHaveAttribute(
      'href',
      '/space/',
    );
  });

  test('featured cases come from content in editorial order', async ({ page }) => {
    await page.goto('/');
    const featured = page.getByRole('region', { name: TEXTS.home.featured.title });

    await expect(featured.getByRole('listitem')).toHaveCount(3);
    await featured.getByRole('listitem').first().getByRole('link').click();

    await expect(page).toHaveURL(/\/projects\/complex-configuration$/);
  });

  test('hero actions lead to projects, resume and contact', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(CONTENT.profile.name);
    await expect(
      main.getByRole('link', { name: TEXTS.home.actions.projects, exact: true }),
    ).toHaveAttribute('href', '/projects');
    await expect(main.getByRole('link', { name: TEXTS.home.actions.contact })).toHaveAttribute(
      'href',
      '/contact',
    );
    await main.getByRole('link', { name: TEXTS.home.actions.resume }).click();
    await expect(page).toHaveURL(/\/resume$/);
  });

  test('english home uses english content', async ({ page }) => {
    await page.goto('/en');

    await expect(
      page.getByRole('heading', { level: 2, name: TEXTS_EN.home.featured.title }),
    ).toBeVisible();
    await expect(
      page
        .getByRole('main')
        .getByRole('link', { name: TEXTS_EN.home.actions.projects, exact: true }),
    ).toHaveAttribute('href', '/en/projects');
  });
});
