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
    // Числа — из сборки; в строке не осталось неподставленных параметров.
    await expect(page.locator('.home-portal__facts')).toHaveText(/^[^{}]*\d+ минут[^{}]*\d МБ\.$/);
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

  test('hero shows open contacts that can be used right away', async ({ page }) => {
    await page.goto('/');
    const contacts = page.getByRole('list', { name: TEXTS.home.contacts.label });

    await expect(contacts.getByRole('listitem')).toHaveCount(CONTENT.profile.contacts.length);
    await expect(contacts.getByRole('link').first()).toHaveAttribute('href', /^mailto:/);
  });

  for (const width of [1024, 1200, 1280, 1440, 1920]) {
    test(`hero keeps the public profiles on one line at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const links = page
        .getByRole('list', { name: TEXTS.home.contacts.label })
        .locator('a[href*="github.com"], a[href*="linkedin.com"]');
      await expect(links).toHaveCount(2);

      await expect
        .poll(() =>
          links.evaluateAll(
            (items) => new Set(items.map((item) => item.getBoundingClientRect().top)).size,
          ),
        )
        .toBe(1);
    });
  }

  test('phone shows the name, role and contact button before the first scroll', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(main.getByText(CONTENT.profile.role, { exact: true })).toBeInViewport({
      ratio: 1,
    });
    await expect(main.getByRole('link', { name: TEXTS.home.actions.contact })).toBeInViewport({
      ratio: 1,
    });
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
