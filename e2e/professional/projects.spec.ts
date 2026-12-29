import { expect, test } from '@playwright/test';

import { CONTENT, TEXTS, TEXTS_EN } from './professional.constants.ts';
import { formatPlural } from './professional.utils.ts';

const caseCount = CONTENT.caseStudies.length;
const independentCount = CONTENT.caseStudies.filter((item) => item.kind === 'independent').length;

test.describe('professional projects catalogue', () => {
  test('shows featured stories, the full catalogue and the status legend', async ({ page }) => {
    await page.goto('/projects');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toContainText(TEXTS.projects.title);
    const featured = main.getByRole('region', { name: TEXTS.projects.featured.title });
    await expect(featured.getByRole('listitem')).toHaveCount(3);

    const catalogue = main.getByRole('region', { name: TEXTS.projects.catalogue.title });
    await expect(catalogue.getByRole('listitem')).toHaveCount(caseCount);
    await expect(
      catalogue.getByText(formatPlural(TEXTS.projects.catalogue.count, caseCount)),
    ).toBeVisible();
    await expect(
      main
        .getByRole('region', { name: TEXTS.projects.legend.title })
        .getByText(TEXTS.projects.status['implemented-unverified'].label),
    ).toBeVisible();
  });

  test('filters by kind and keeps the filter in the URL', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: TEXTS.projects.catalogue.title });

    // Клик до гидрации теряется, поэтому повторяем до результата.
    await expect(async () => {
      await catalogue
        .getByRole('button', { name: TEXTS.projects.filters.independent })
        .click({ timeout: 1000 });
      await expect(page).toHaveURL(/\/projects\?kind=independent$/, { timeout: 500 });
    }).toPass();
    await expect(
      catalogue.getByRole('button', { name: TEXTS.projects.filters.independent }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(catalogue.getByRole('listitem')).toHaveCount(independentCount);
    await expect(
      catalogue.getByText(formatPlural(TEXTS.projects.catalogue.count, independentCount)),
    ).toBeVisible();
  });

  test('searches and offers a reset when nothing matches', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: TEXTS.projects.catalogue.title });
    const search = catalogue.getByRole('searchbox', { name: TEXTS.projects.search.label });

    await search.fill('legacy');
    await expect(catalogue.getByRole('listitem')).toHaveCount(1);
    await expect(page).toHaveURL(/q=legacy/);

    await search.fill('несуществующий запрос');
    await expect(catalogue.getByText(TEXTS.projects.empty.title)).toBeVisible();
    await catalogue.getByRole('button', { name: TEXTS.projects.empty.reset }).click();

    await expect(page).toHaveURL(/\/projects$/);
    await expect(catalogue.getByRole('listitem')).toHaveCount(caseCount);
  });

  test('restores the state from a direct link', async ({ page }) => {
    await page.goto('/projects?kind=engineering&q=api');
    const catalogue = page.getByRole('region', { name: TEXTS.projects.catalogue.title });

    await expect(catalogue.getByRole('searchbox')).toHaveValue('api');
    await expect(
      catalogue.getByRole('button', { name: TEXTS.projects.filters.engineering }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(catalogue.getByRole('listitem')).toHaveCount(1);
  });

  test('english catalogue uses english content', async ({ page }) => {
    await page.goto('/en/projects');

    await expect(
      page.getByRole('heading', { level: 2, name: TEXTS_EN.projects.catalogue.title }),
    ).toBeVisible();
    await expect(
      page.getByText(formatPlural(TEXTS_EN.projects.catalogue.count, caseCount)),
    ).toBeVisible();
  });
});
