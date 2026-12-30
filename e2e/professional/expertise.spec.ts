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
    await expect(main.getByRole('radio', { name: getAreaLabel('graphics') })).toBeChecked();
  });

  test('deep-links into a direction without cases', async ({ page }) => {
    await page.goto('/expertise#graphics');
    const proof = page.getByRole('main').getByRole('region', { name: getAreaLabel('graphics') });

    await expect(proof.getByText(TEXTS.expertise.proof.noCases)).toBeVisible();
  });

  test('marks sandbox practice apart from commercial cases', async ({ page }) => {
    await page.goto('/expertise#graphics');
    const proof = page.getByRole('main').getByRole('region', { name: getAreaLabel('graphics') });

    await expect(proof.getByText(TEXTS.expertise.sandbox)).toBeVisible();
    await proof.getByRole('link', { name: getLabTitle('shader-nebula') }).click();
    await expect(page).toHaveURL(/\/lab\/shader-nebula$/);
  });

  test('lists every direction as a non-interactive alternative', async ({ page }) => {
    await page.goto('/expertise');
    const index = page.getByRole('region', { name: TEXTS.expertise.index.title });

    await expect(index.getByRole('heading', { level: 3 })).toHaveCount(
      CONTENT.competencyAreas.length,
    );
    await expect(index.getByText(TEXTS.expertise.depth.level.growth).first()).toBeVisible();
  });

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
