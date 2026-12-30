import { expect, test } from '@playwright/test';

import { findBrokenWords } from '../shared/table.utils.ts';
import { LAB_TEXTS, TEXTS } from './professional.constants.ts';
import { formatPlural, getCaseLabel, getLabTitle } from './professional.utils.ts';

const workspace = TEXTS.lab.workspace;
const urlState = LAB_TEXTS.urlState;

/** Сводка списка в песочнице URL State — та же сборка, что в `UrlStatePreview`. */
function getPageSummary(pageNumber: number, pageCount: number, total: number): string {
  return `${urlState.page} ${pageNumber} ${urlState.of} ${pageCount} · ${total} ${urlState.tasks}`;
}

/** Имя поля «Макс.» в строке редактора матрицы (строки с единицы), как в `MatrixEditor`. */
const secondRowMax = `${LAB_TEXTS.matrix.fields.max}, ${LAB_TEXTS.matrix.row} 2`;

test.describe('professional lab', () => {
  test('lists only working sandboxes, without planned experiments', async ({ page }) => {
    await page.goto('/lab');
    const catalogue = page.getByRole('region', { name: TEXTS.lab.catalogue.title });

    await expect(catalogue.getByRole('listitem')).toHaveCount(9);
    await expect(catalogue.getByText(formatPlural(TEXTS.lab.catalogue.count, 9))).toBeVisible();
    await expect(catalogue.getByText(getLabTitle('temporal-identity'))).toHaveCount(0);
  });

  test('opens a sandbox with a live workspace', async ({ page }) => {
    await page.goto('/lab');
    await page.getByRole('link', { name: getCaseLabel('complex-configuration') }).click();

    await expect(page).toHaveURL(/\/lab\/complex-configuration$/);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getCaseLabel('complex-configuration'),
    );
    await expect(main.getByText(LAB_TEXTS.planForm.task)).toBeVisible();

    await main.getByRole('combobox', { name: workspace.fixture }).selectOption('over-limit');
    await expect(main.getByText(workspace.invalid)).toBeVisible();
  });

  test('links a sandbox to its source and tests', async ({ page }) => {
    await page.goto('/lab/contract-drift');
    const about = page.getByRole('region', { name: LAB_TEXTS.meta.title });

    await expect(about.getByRole('link', { name: LAB_TEXTS.meta.source })).toHaveAttribute(
      'href',
      /\/tree\/master\/src\/modules\/contract-drift$/,
    );
    await expect(about.getByRole('link', { name: LAB_TEXTS.meta.tests })).toHaveAttribute(
      'href',
      /\/blob\/master\/src\/modules\/contract-drift\/.+\.test\.ts$/,
    );
  });

  test('deep-links into the code tab of a sandbox', async ({ page }) => {
    await page.goto('/lab/api-independence#code');

    await expect(page.getByRole('tab', { name: workspace.tabs.code })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('blocks or degrades a drifted API response', async ({ page }) => {
    await page.goto('/lab/contract-drift');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getLabTitle('contract-drift'));
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main
        .getByRole('combobox', { name: LAB_TEXTS.contractDrift.fields.variant.label })
        .selectOption('enum-drift');
      await expect(main.getByText(LAB_TEXTS.contractDrift.preview.decisions.blocked)).toBeVisible({
        timeout: 500,
      });
    }).toPass();

    await main
      .getByRole('combobox', { name: LAB_TEXTS.contractDrift.fields.mode.label })
      .selectOption('diagnostic');
    await expect(main.getByText(LAB_TEXTS.contractDrift.preview.decisions.degraded)).toBeVisible();
    await expect(main.getByText(LAB_TEXTS.contractDrift.preview.fallback)).toBeVisible();
  });

  test('shows a stale response and fixes it with a race strategy', async ({ page }) => {
    await page.goto('/lab/async-race');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getLabTitle('async-race'));
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main.getByRole('combobox', { name: workspace.fixture }).selectOption('stale');
      await expect(main.getByText(LAB_TEXTS.asyncRace.preview.stale)).toBeVisible({
        timeout: 500,
      });
    }).toPass();

    await main
      .getByRole('combobox', { name: LAB_TEXTS.asyncRace.fields.strategy.label })
      .selectOption('abort');
    await expect(main.getByText(LAB_TEXTS.asyncRace.preview.fresh)).toBeVisible();
    await expect(
      main.getByRole('cell', { name: LAB_TEXTS.asyncRace.preview.outcomes.aborted }),
    ).toBeVisible();
  });

  test('catches a naive mapper with a fixture, not with a round-trip', async ({ page }) => {
    await page.goto('/lab/mapper-round-trip');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getLabTitle('mapper-round-trip'),
    );
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main.getByRole('combobox', { name: workspace.fixture }).selectOption('yen');
      await expect(main.getByText(LAB_TEXTS.mapper.preview.failed)).toBeVisible({ timeout: 500 });
    }).toPass();

    await main.getByRole('checkbox', { name: LAB_TEXTS.mapper.fields.naive.label }).uncheck();
    await expect(main.getByText(LAB_TEXTS.mapper.preview.passed)).toBeVisible();
  });

  test('counts listeners a leaky custom element leaves behind', async ({ page }) => {
    await page.goto('/lab/framework-agnostic-ui');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getLabTitle('framework-agnostic-ui'),
    );
    await expect(async () => {
      await main.getByRole('combobox', { name: workspace.fixture }).selectOption('leak');
      await expect(main.getByText(LAB_TEXTS.widget.preview.leak)).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    const measured = main.getByRole('definition').nth(1);
    await expect(measured).toHaveText('5');

    await main.getByRole('checkbox', { name: LAB_TEXTS.widget.fields.cleanup.label }).check();
    await expect(measured).toHaveText('2');
    await main.getByRole('button', { name: '4 / 5' }).first().click();
    await expect(main.getByText('Vue-хост: dq-rate { value: 4, previous: 3 }')).toBeVisible();
  });

  test('restores list state from the url, resets the page and goes back', async ({ page }) => {
    await page.goto('/lab/url-state');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getLabTitle('url-state'));
    await expect(async () => {
      await main.getByRole('combobox', { name: workspace.fixture }).selectOption('deep-link');
      await expect(main.getByText(getPageSummary(2, 3, 13))).toBeVisible({ timeout: 500 });
    }).toPass();

    await main
      .getByRole('textbox', { name: LAB_TEXTS.urlState.address })
      .fill('?status=done&page=zero');
    await main.getByRole('button', { name: LAB_TEXTS.urlState.open }).click();
    await expect(main.getByText('page=zero')).toBeVisible();
    await expect(main.getByText(getPageSummary(1, 2, 7))).toBeVisible();

    await main.getByRole('button', { name: LAB_TEXTS.urlState.back }).click();
    await expect(main.getByText(getPageSummary(2, 3, 13))).toBeVisible();
  });

  test('keeps the words of the url state table whole on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/lab/url-state');
    await expect(page.getByRole('main').getByRole('row')).toHaveCount(6);
    await expect.poll(() => page.evaluate(findBrokenWords)).toEqual([]);

    await page.setViewportSize({ width: 360, height: 740 });
    await expect.poll(() => page.evaluate(findBrokenWords)).toEqual([]);
  });

  test('marks the exact cell that breaks a matrix invariant', async ({ page }) => {
    await page.goto('/lab/matrix-invariants');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      getLabTitle('matrix-invariants'),
    );
    await expect(async () => {
      await main.getByRole('combobox', { name: workspace.fixture }).selectOption('min-max');
      await expect(main.getByText('rows[1].max', { exact: false }).first()).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    await expect(main.getByRole('spinbutton', { name: secondRowMax })).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    await main.getByRole('spinbutton', { name: secondRowMax }).fill('40');
    await main.getByRole('spinbutton', { name: secondRowMax }).blur();
    await expect(main.getByText(LAB_TEXTS.matrix.valid)).toBeVisible();
  });

  test('draws the nebula shader and counts the cost of a slider', async ({ page }) => {
    await page.goto('/lab/shader-nebula');
    const main = page.getByRole('main');
    const { fields, preview } = LAB_TEXTS.nebula;

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getLabTitle('shader-nebula'));
    await expect(main.getByRole('img', { name: preview.canvas })).toBeVisible();
    await expect(async () => {
      await main.getByRole('slider', { name: fields.octaves.label }).fill('2');
      await expect(main.getByText(`${preview.samples}: 6`)).toBeVisible({ timeout: 500 });
    }).toPass();

    await page.getByRole('tab', { name: workspace.tabs.code }).click();
    await expect(main.getByText('gl_FragColor', { exact: false })).toBeVisible();
  });

  test('has no page for a planned experiment', async ({ page }) => {
    const response = await page.goto('/lab/temporal-identity');

    expect(response?.status()).toBe(404);
  });
});
