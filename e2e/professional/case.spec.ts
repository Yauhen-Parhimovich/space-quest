import { expect, test } from '@playwright/test';

import { TEXTS, TEXTS_EN } from './professional.constants.ts';
import { formatMessage, getCaseLabel, getLabTitle } from './professional.utils.ts';

const layers = TEXTS.case.layers;
const apiIndependence = getCaseLabel('api-independence');

test.describe('professional case study', () => {
  test('opens from the catalogue on the brief layer', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: TEXTS.projects.catalogue.title });

    await catalogue.getByRole('link', { name: apiIndependence }).click();

    await expect(page).toHaveURL(/\/projects\/api-independence$/);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(apiIndependence);
    await expect(main.getByRole('tab', { name: layers.brief })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(main.getByRole('heading', { name: TEXTS.case.brief.decision })).toBeVisible();
  });

  test('walks the layers and keeps the layer in the hash', async ({ page }) => {
    await page.goto('/projects/api-independence');
    const main = page.getByRole('main');
    await expect(main.getByRole('tab', { name: layers.brief })).toBeVisible();

    // Клик до гидрации теряется, поэтому повторяем до результата.
    await expect(async () => {
      await main.getByRole('button', { name: layers.next.engineering }).click({ timeout: 1000 });
      await expect(page).toHaveURL(/#engineering$/, { timeout: 500 });
    }).toPass();
    await expect(
      main.getByRole('heading', { name: TEXTS.case.engineering.evidence }),
    ).toBeVisible();
    await expect(
      main.getByText(TEXTS.projects.status.commercial.label, { exact: true }),
    ).toBeVisible();

    await main.getByRole('tab', { name: layers.engineering }).press('ArrowRight');
    await expect(page).toHaveURL(/#explore$/);
    await expect(main.getByRole('heading', { name: getLabTitle('contract-drift') })).toBeVisible();
  });

  test('deep-links straight into a layer', async ({ page }) => {
    await page.goto('/projects/complex-configuration#explore');
    const main = page.getByRole('main');

    await expect(main.getByRole('tab', { name: layers.explore })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // Мост в Space на странице кейса один — в боковой панели (флаг `spaceEnabled`).
    const spaceLink = page.getByRole('link', { name: TEXTS.case.meta.spaceCta.engineering });
    await expect(spaceLink).toHaveCount(1);
    await expect(spaceLink).toHaveAttribute('href', '/space/mission/G-02');
  });

  test('links the case meta to its working sandboxes', async ({ page }) => {
    await page.goto('/projects/complex-configuration');
    const meta = page.getByRole('complementary', { name: TEXTS.case.meta.title });

    await expect(meta.getByText(TEXTS.case.meta.demoNone, { exact: true })).toHaveCount(0);
    await expect(
      meta.getByRole('link', {
        name: formatMessage(TEXTS.case.meta.sandbox, {
          title: getCaseLabel('complex-configuration'),
        }),
      }),
    ).toHaveAttribute('href', '/lab/complex-configuration');
    await meta
      .getByRole('link', {
        name: formatMessage(TEXTS.case.meta.sandbox, { title: getLabTitle('matrix-invariants') }),
      })
      .click();
    await expect(page).toHaveURL(/\/lab\/matrix-invariants$/);
  });

  test('lists the same working sandboxes in the explore layer and in the meta', async ({
    page,
  }) => {
    await page.goto('/projects/api-independence#explore');
    const panel = page.getByRole('tabpanel', { name: layers.explore });
    const titles = [
      apiIndependence,
      getLabTitle('contract-drift'),
      getLabTitle('mapper-round-trip'),
    ];

    await expect(panel.getByRole('listitem').getByRole('heading')).toHaveText(titles);
    await expect(panel.getByText(TEXTS.lab.status.demo, { exact: true })).toHaveCount(3);
    await expect(
      page
        .getByRole('complementary', { name: TEXTS.case.meta.title })
        .getByRole('definition')
        .getByRole('link'),
    ).toHaveText(titles.map((title) => formatMessage(TEXTS.case.meta.sandbox, { title })));

    await panel.getByRole('link', { name: apiIndependence }).click();
    await expect(page).toHaveURL(/\/lab\/api-independence$/);
  });

  test('says honestly when a case has no approved sandbox', async ({ page }) => {
    await page.goto('/projects/barry#explore');

    await expect(page.getByText(TEXTS.case.explore.emptyTitle)).toBeVisible();
  });

  test('serves the English version and a 404 for unknown cases', async ({ page }) => {
    await page.goto('/en/projects/api-independence');
    await expect(page.getByRole('tab', { name: TEXTS_EN.case.layers.engineering })).toBeVisible();

    const response = await page.goto('/projects/unknown-case');
    expect(response?.status()).toBe(404);
  });
});
