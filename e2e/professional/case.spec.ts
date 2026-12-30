import { expect, test } from '@playwright/test';

import { CONTENT_EN, TEXTS, TEXTS_EN } from './professional.constants.ts';
import {
  formatMessage,
  getCaseContribution,
  getCaseLabel,
  getCaseSchemeSteps,
  getCaseTitle,
  getLabTitle,
} from './professional.utils.ts';

const layers = TEXTS.case.layers;
const apiIndependence = getCaseLabel('api-independence');

test.describe('professional case study', () => {
  test('opens from the catalogue on the brief layer', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: TEXTS.projects.catalogue.title });

    await catalogue.getByRole('link', { name: apiIndependence }).click();

    await expect(page).toHaveURL(/\/projects\/api-independence$/);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getCaseTitle('api-independence'),
    );
    await expect(
      main.getByText(`${TEXTS.case.eyebrow.engineering} · ${apiIndependence}`),
    ).toBeVisible();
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

  for (const slug of ['shared-engineering', 'barry']) {
    test(`states the role and the limits of the contribution: ${slug}`, async ({ page }) => {
      await page.goto(`/projects/${slug}#engineering`);
      const panel = page.getByRole('tabpanel', { name: layers.engineering });

      await expect(
        panel.getByRole('heading', { name: TEXTS.case.engineering.contribution }),
      ).toBeVisible();
      await Promise.all(
        getCaseContribution(slug).map((text) =>
          expect(panel.getByText(text, { exact: true })).toBeVisible(),
        ),
      );
    });
  }

  for (const slug of ['api-independence', 'complex-configuration']) {
    test(`draws the generalised data flow on desktop and phone: ${slug}`, async ({ page }) => {
      await page.goto(`/projects/${slug}#engineering`);
      const scheme = page.getByRole('region', { name: TEXTS.case.engineering.scheme });

      await expect(scheme.getByRole('listitem').getByRole('heading')).toHaveText(
        getCaseSchemeSteps(slug),
      );

      await page.setViewportSize({ width: 320, height: 640 });
      await expect(scheme.getByText(TEXTS.case.engineering.schemeNote)).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test('has no scheme in the cases without one', async ({ page }) => {
    await page.goto('/projects/shared-engineering#engineering');

    await expect(
      page.getByRole('heading', { name: TEXTS.case.engineering.contribution }),
    ).toBeVisible();
    await expect(page.getByRole('region', { name: TEXTS.case.engineering.scheme })).toHaveCount(0);
  });

  test('keeps the longest case title inside a phone screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/projects/shared-engineering');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test('has no explore layer when a case has no sandbox', async ({ page }) => {
    await page.goto('/projects/barry');
    const main = page.getByRole('main');
    const nextEngineering = main.getByRole('button', { name: layers.next.engineering });

    await expect(main.getByRole('tab')).toHaveText([layers.brief, layers.engineering]);
    // Клик до гидрации теряется, поэтому повторяем до результата.
    await expect(async () => {
      await nextEngineering.click({ timeout: 1000 });
      await expect(page).toHaveURL(/#engineering$/, { timeout: 500 });
    }).toPass();
    await expect(
      main.getByRole('heading', { name: TEXTS.case.engineering.contribution }),
    ).toBeVisible();
    await expect(main.getByRole('button', { name: layers.next.explore })).toHaveCount(0);

    // Прямая ссылка на слой, которого нет, открывает «Обзор»; кнопка работает — страница ожила.
    await page.goto('/projects/client-booking#explore');
    await expect(main.getByRole('tab', { name: layers.brief })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(main.getByRole('heading', { name: TEXTS.case.brief.decision })).toBeVisible();
    await expect(async () => {
      await nextEngineering.click({ timeout: 1000 });
      await expect(page).toHaveURL(/#engineering$/, { timeout: 500 });
    }).toPass();
  });

  test('serves the English version and a 404 for unknown cases', async ({ page }) => {
    await page.goto('/en/projects/api-independence');
    await expect(page.getByRole('tab', { name: TEXTS_EN.case.layers.engineering })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      getCaseTitle('api-independence', CONTENT_EN),
    );

    const response = await page.goto('/projects/unknown-case');
    expect(response?.status()).toBe(404);
  });
});
