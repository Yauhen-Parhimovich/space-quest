import { expect, test } from '@playwright/test';

import { CONTENT, CONTENT_EN, TEXTS, TEXTS_EN } from './professional.constants.ts';
import {
  getAreaLabel,
  getCaseLabel,
  getCompetencyLabel,
  getLabTitle,
  getPageTitle,
} from './professional.utils.ts';

const architecture = getAreaLabel('architecture');
const languages = getAreaLabel('languages');

const strengths = CONTENT.competencies.filter(({ depth }) => depth !== 'growth');
const strengthAreaIds = new Set(strengths.map(({ area }) => area));
const growthCount = CONTENT.competencies.length - strengths.length;

test.describe('professional expertise', () => {
  test('opens on the first direction with its evidence', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    const map = main.getByRole('radiogroup', { name: TEXTS.expertise.map.label });

    await expect(map.getByRole('radio', { name: architecture })).toBeChecked();
    const proof = main.getByRole('region', { name: architecture });
    await expect(proof.getByText(getCompetencyLabel('data-modeling'))).toBeVisible();
    await proof.getByRole('link', { name: getCaseLabel('api-independence') }).click();
    await expect(page).toHaveURL(/\/projects\/api-independence$/);
  });

  test('a click on a direction updates the proof panel and the hash', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    await expect(main.getByRole('radio', { name: architecture })).toBeChecked();

    // Клик до гидрации теряется, поэтому повторяем, пока хеш не сменится.
    await expect(async () => {
      await main.getByRole('radio', { name: languages }).click();
      await expect(page).toHaveURL(/#languages$/, { timeout: 500 });
    }).toPass();
    const proof = main.getByRole('region', { name: languages });
    await expect(proof.getByText(getCompetencyLabel('typescript'), { exact: true })).toBeVisible();
  });

  test('arrows move the selection across the map', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    // Хеш меняется только после гидратации страницы: клик до неё теряется, повторяем.
    await expect(async () => {
      await main.getByRole('radio', { name: languages }).click();
      await expect(page).toHaveURL(/#languages$/, { timeout: 500 });
    }).toPass();

    await page.keyboard.press('ArrowRight');
    await expect(main.getByRole('radio', { name: getAreaLabel('frameworks') })).toBeFocused();
    await expect(page).toHaveURL(/#frameworks$/);

    await page.keyboard.press('Home');
    await expect(main.getByRole('radio', { name: architecture })).toBeChecked();
    await page.keyboard.press('ArrowLeft');
    await expect(main.getByRole('radio', { name: getAreaLabel('delivery') })).toBeChecked();
  });

  test('keeps growth areas collapsed until the visitor opens them', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    const index = main.getByRole('region', { name: TEXTS.expertise.index.title });
    const graphics = main.getByRole('heading', { level: 3, name: getAreaLabel('graphics') });

    await expect(main.getByRole('radio', { name: getAreaLabel('graphics') })).toHaveCount(0);
    await expect(graphics).toBeHidden();
    await main.getByText(TEXTS.expertise.growth.title, { exact: true }).click();
    await expect(graphics).toBeVisible();
    await expect(
      index.getByText(getCompetencyLabel('async-concurrency'), { exact: true }),
    ).toBeVisible();
    await expect(index.getByText(TEXTS.expertise.depth.level.growth, { exact: true })).toHaveCount(
      growthCount,
    );
  });

  test('deep-links into a growth area and marks its sandbox practice', async ({ page }) => {
    await page.goto('/expertise#graphics');
    const index = page.getByRole('region', { name: TEXTS.expertise.index.title });

    await expect(page.getByText(TEXTS.expertise.growth.title, { exact: true })).toBeInViewport();
    await expect(index.getByText(TEXTS.expertise.sandbox).last()).toBeVisible();
    await index.getByRole('link', { name: getLabTitle('shader-nebula') }).click();
    await expect(page).toHaveURL(/\/lab\/shader-nebula$/);
  });

  test('lists the main directions as a non-interactive alternative', async ({ page }) => {
    await page.goto('/expertise');
    const index = page.getByRole('region', { name: TEXTS.expertise.index.title });

    await expect(index.getByRole('heading', { level: 3 })).toHaveCount(strengthAreaIds.size);
    await expect(page.getByRole('radio')).toHaveCount(strengthAreaIds.size);
  });

  for (const width of [1024, 1200, 1280, 1440]) {
    test(`keeps the map labels apart at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/expertise');
      await expect(page.getByRole('radio')).toHaveCount(strengthAreaIds.size);

      const overlaps = await page.getByRole('radio').evaluateAll((nodes) => {
        const boxes = nodes.map((node) => ({
          text: node.textContent.trim(),
          box: node.getBoundingClientRect(),
        }));
        return boxes.flatMap((a, index) =>
          boxes
            .slice(index + 1)
            .filter(
              (b) =>
                a.box.left < b.box.right &&
                b.box.left < a.box.right &&
                a.box.top < b.box.bottom &&
                b.box.top < a.box.bottom,
            )
            .map((b) => `${a.text} × ${b.text}`),
        );
      });
      expect(overlaps).toEqual([]);
    });
  }

  test('renders in English', async ({ page }) => {
    await page.goto('/en/expertise');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      getPageTitle(TEXTS_EN.expertise),
    );
    await expect(
      page.getByRole('radio', { name: getAreaLabel('architecture', CONTENT_EN) }),
    ).toBeChecked();
  });
});
