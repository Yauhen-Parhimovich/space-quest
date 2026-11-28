import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('professional shell', () => {
  test('home renders in Russian by default', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Dev Quest$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru-RU');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      page
        .getByRole('navigation', { name: 'Основная навигация' })
        .getByRole('link', { name: 'Главная' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('rail navigation marks the current section', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Основная навигация' });

    await nav.getByRole('link', { name: 'Проекты' }).click();

    await expect(page).toHaveURL(/\/projects$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Решения. Не лозунги.' }),
    ).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Проекты' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('locale switch keeps the page and exposes hreflang alternates', async ({ page }) => {
    await page.goto('/projects');

    await page
      .getByRole('navigation', { name: 'Язык сайта' })
      .getByRole('link', { name: 'English' })
      .click();

    await expect(page).toHaveURL(/\/en\/projects$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Solutions. Not slogans.' }),
    ).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/projects$/);
    await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
      'href',
      /\/projects$/,
    );
  });

  test('unknown routes show the 404 page with a way home', async ({ page }) => {
    await page.goto('/no-such-page');

    await expect(page.getByRole('heading', { level: 1, name: 'Такой страницы нет' })).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'На главную' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('robots.txt and sitemap are generated', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain('Sitemap:');

    const sitemap = await request.get('/sitemap_index.xml');
    expect(sitemap.ok()).toBe(true);
  });

  test('home has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/');

    const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    expect(violations).toEqual([]);
  });

  test('mobile layout has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    await expect(
      page
        .getByRole('navigation', { name: 'Основная навигация' })
        .getByRole('link', { name: 'Проекты' }),
    ).toBeVisible();
  });
});
