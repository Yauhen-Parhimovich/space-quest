import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

import { CONTENT, TEXTS, TEXTS_EN } from './professional.constants.ts';
import { getCaseLabel, getLabTitle } from './professional.utils.ts';

/** Пользовательские сценарии из IA §4 «Сценарии и состояния», проходятся только через UI. */

function getNav(page: Page): Locator {
  return page.getByRole('navigation', { name: TEXTS.nav.label });
}

test.describe('professional user journeys', () => {
  test('recruiter reaches the resume and a contact without the space', async ({ page }) => {
    const spaceRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/space')) {
        spaceRequests.push(request.url());
      }
    });

    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: TEXTS.home.actions.resume }).click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.getByRole('link', { name: TEXTS.resume.download })).toBeVisible();

    await page.getByRole('banner').getByRole('link', { name: TEXTS.nav.contact }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('link', { name: TEXTS.contact.email.action })).toBeVisible();

    await expect(page.locator('canvas')).toHaveCount(0);
    expect(spaceRequests).toEqual([]);
  });

  test('CTO walks a case through every layer to the competency map', async ({ page }) => {
    await page.goto('/projects');
    await page
      .getByRole('region', { name: TEXTS.projects.catalogue.title })
      .getByRole('link', { name: getCaseLabel('api-independence') })
      .click();
    const main = page.getByRole('main');

    // Клик до гидрации теряется, поэтому повторяем, пока хеш не сменится.
    await expect(async () => {
      await main.getByRole('tab', { name: TEXTS.case.layers.engineering }).click({ timeout: 1000 });
      await expect(page).toHaveURL(/#engineering$/, { timeout: 500 });
    }).toPass();
    await expect(
      main.getByRole('heading', { name: TEXTS.case.engineering.evidence }),
    ).toBeVisible();
    await expect(main.getByText(TEXTS.case.engineering.evidenceLead)).toBeVisible();

    await main.getByRole('tab', { name: TEXTS.case.layers.explore }).click();
    await expect(page).toHaveURL(/#explore$/);
    await expect(main.getByRole('heading', { name: getLabTitle('contract-drift') })).toBeVisible();

    await getNav(page).getByRole('link', { name: TEXTS.nav.expertise }).click();
    await expect(page).toHaveURL(/\/expertise$/);
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('client sees the honest status of a personal project before contacting', async ({
    page,
  }) => {
    await page.goto('/');
    await getNav(page).getByRole('link', { name: TEXTS.nav.projects }).click();
    const catalogue = page.getByRole('region', { name: TEXTS.projects.catalogue.title });

    await catalogue.getByRole('button', { name: TEXTS.projects.filters.independent }).click();
    await expect(page).toHaveURL(/\?kind=independent$/);
    await catalogue.getByRole('link', { name: getCaseLabel('client-booking') }).click();

    await expect(page).toHaveURL(/\/projects\/client-booking$/);
    await expect(
      page.getByRole('main').getByText(TEXTS.projects.status.planned.label).first(),
    ).toBeVisible();

    await page.getByRole('banner').getByRole('link', { name: TEXTS.nav.contact }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('direct links open the target without an intermediate screen', async ({ page }) => {
    const response = await page.goto('/en/projects/complex-configuration#engineering');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('tab', { name: TEXTS_EN.case.layers.engineering })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page.goto('/projects?kind=engineering');
    await expect(
      page.getByRole('region', { name: TEXTS.projects.catalogue.title }).getByRole('listitem'),
    ).toHaveCount(CONTENT.caseStudies.filter((item) => item.kind === 'engineering').length);
  });

  test('a shared page carries the locale share card', async ({ page, request }) => {
    await page.goto('/en/projects');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toMatch(/\/og\/en\.png$/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    const card = await request.get('/og/en.png');
    expect(card.headers()['content-type']).toBe('image/png');
  });

  test('author and project pages carry schema.org data', async ({ page }) => {
    async function readJsonLd(path: string): Promise<unknown> {
      await page.goto(path);
      const script = page.locator('script[type="application/ld+json"]');
      await expect(script).toHaveCount(1);
      return JSON.parse((await script.textContent()) ?? '');
    }
    const person = {
      '@type': 'Person',
      name: CONTENT.profile.name,
      jobTitle: CONTENT.profile.role,
    };
    const sameAs = CONTENT.profile.contacts
      .filter(({ kind }) => kind === 'link')
      .map(({ value }) => value);

    const profilePage = { '@type': 'ProfilePage', mainEntity: { ...person, sameAs } };

    expect(await readJsonLd('/')).toMatchObject(profilePage);
    expect(await readJsonLd('/about')).toMatchObject(profilePage);
    expect(await readJsonLd('/projects/api-independence')).toMatchObject({
      '@type': 'CreativeWork',
      name: getCaseLabel('api-independence'),
      author: person,
    });
  });
});
