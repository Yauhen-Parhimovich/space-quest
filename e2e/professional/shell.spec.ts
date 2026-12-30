import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { findSmallTargets } from '../shared/touch.utils.ts';
import { TEXTS, TEXTS_EN } from './professional.constants.ts';
import { getPageTitle } from './professional.utils.ts';

test.describe('professional shell', () => {
  test('home renders in Russian by default', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Dev Quest$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru-RU');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      page
        .getByRole('navigation', { name: TEXTS.nav.label })
        .getByRole('link', { name: TEXTS.nav.home }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('rail navigation marks the current section', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: TEXTS.nav.label });

    await nav.getByRole('link', { name: TEXTS.nav.projects }).click();

    await expect(page).toHaveURL(/\/projects$/);
    await expect(
      page.getByRole('heading', { level: 1, name: getPageTitle(TEXTS.projects) }),
    ).toBeVisible();
    await expect(nav.getByRole('link', { name: TEXTS.nav.projects })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('locale switch keeps the page and exposes hreflang alternates', async ({ page }) => {
    await page.goto('/projects');

    await page
      .getByRole('navigation', { name: TEXTS.locale.label })
      .getByRole('link', { name: 'English' })
      .click();

    await expect(page).toHaveURL(/\/en\/projects$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { level: 1, name: getPageTitle(TEXTS_EN.projects) }),
    ).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/projects$/);
    await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
      'href',
      /\/projects$/,
    );
  });

  test('unknown routes show the 404 page with a way home', async ({ page }) => {
    await page.goto('/no-such-page');

    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.error.notFoundTitle }),
    ).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: TEXTS.actions.toHome }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('robots.txt and sitemap are generated', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain('Sitemap:');

    const sitemap = await request.get('/sitemap_index.xml');
    expect(sitemap.ok()).toBe(true);
  });

  test('phone gets a labelled bottom bar and a «More» sheet', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: TEXTS.nav.label });
    const more = nav.getByRole('button', { name: TEXTS.nav.more });
    const sheet = page.getByRole('dialog', { name: TEXTS.nav.more });

    await expect(nav.getByRole('link')).toHaveText([
      TEXTS.nav.home,
      TEXTS.nav.projects,
      TEXTS.nav.experience,
      TEXTS.nav.resume,
    ]);
    await expect(nav.getByRole('link', { name: TEXTS.nav.home })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(
      page.getByRole('banner').getByRole('link', { name: TEXTS.actions.write }),
    ).toHaveAttribute('href', '/contact');

    // Клик до гидрации теряется, поэтому повторяем, пока лист не откроется.
    await expect(async () => {
      await more.click({ timeout: 1000 });
      await expect(sheet).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(sheet.getByRole('link', { name: TEXTS.actions.spaceShort })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(more).toBeFocused();

    await more.click();
    await sheet.getByRole('link', { name: TEXTS.nav.expertise }).click();
    await expect(page).toHaveURL(/\/expertise$/);
    await expect(sheet).toBeHidden();

    await more.click();
    await sheet.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/expertise$/);
    await expect(page.getByRole('dialog')).toBeHidden();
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
        .getByRole('navigation', { name: TEXTS.nav.label })
        .getByRole('link', { name: TEXTS.nav.projects }),
    ).toBeVisible();
  });
});

/** Экраны со всеми видами кнопок, ссылок, фильтров и полей; английский — самые короткие подписи. */
const touchRoutes = [
  '/en',
  '/about',
  '/experience',
  '/expertise',
  '/projects',
  '/projects/api-independence',
  '/contact',
  '/lab/url-state',
  '/lab/matrix-invariants',
  '/lab/shader-nebula',
];

for (const route of touchRoutes) {
  test(`touch targets are at least 44 px on a phone at ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(findSmallTargets, 'body')).toEqual([]);
  });
}

test('touch targets of the mobile menu sheet are at least 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const sheet = page.getByRole('dialog');
  // Клик до гидрации теряется, поэтому повторяем, пока лист не откроется.
  await expect(async () => {
    await page.locator('.shell-bottom-nav__item').last().click({ timeout: 1000 });
    await expect(sheet).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect.poll(() => page.evaluate(findSmallTargets, 'dialog[open]')).toEqual([]);
});
