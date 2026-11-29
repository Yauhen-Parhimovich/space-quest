import { expect, test } from '@playwright/test';

test.describe('professional lab', () => {
  test('lists sandboxes and planned experiments, filters by status in the URL', async ({
    page,
  }) => {
    await page.goto('/lab');
    const catalogue = page.getByRole('region', { name: 'Каталог экспериментов' });

    await expect(catalogue.getByRole('listitem')).toHaveCount(14);
    await catalogue.getByRole('button', { name: 'Песочницы' }).click();

    await expect(page).toHaveURL(/\/lab\?status=demo$/);
    await expect(catalogue.getByRole('listitem')).toHaveCount(2);
    await expect(catalogue.getByText('2 записи')).toBeVisible();
  });

  test('opens a sandbox with a live workspace', async ({ page }) => {
    await page.goto('/lab');
    await page.getByRole('link', { name: 'Complex Configuration' }).click();

    await expect(page).toHaveURL(/\/lab\/complex-configuration$/);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Complex Configuration');
    await expect(main.getByText('Превысьте лимит тарифа', { exact: false })).toBeVisible();

    await main.getByRole('combobox', { name: 'Пресет' }).selectOption('over-limit');
    await expect(main.getByText('Инвариант нарушен')).toBeVisible();
  });

  test('deep-links into the code tab of a sandbox', async ({ page }) => {
    await page.goto('/lab/api-independence#code');

    await expect(page.getByRole('tab', { name: 'Код' })).toHaveAttribute('aria-selected', 'true');
  });

  test('marks a planned experiment honestly', async ({ page }) => {
    await page.goto('/lab/contract-drift');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Contract Drift / Zod');
    await expect(main.getByText('Эксперимент запланирован')).toBeVisible();
  });
});
