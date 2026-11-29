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
    await expect(catalogue.getByRole('listitem')).toHaveCount(3);
    await expect(catalogue.getByText('3 записи')).toBeVisible();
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

  test('blocks or degrades a drifted API response', async ({ page }) => {
    await page.goto('/lab/contract-drift');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Contract Drift');
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Ответ API' }).selectOption('enum-drift');
      await expect(main.getByText('Заблокирован: из ответа ничего не показано')).toBeVisible({
        timeout: 500,
      });
    }).toPass();

    await main.getByRole('combobox', { name: 'Реакция клиента' }).selectOption('diagnostic');
    await expect(
      main.getByText('Частично: валидные поля показаны', { exact: false }),
    ).toBeVisible();
    await expect(main.getByText('недоступно')).toBeVisible();
  });

  test('marks a planned experiment honestly', async ({ page }) => {
    await page.goto('/lab/async-race');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Async Race Lab');
    await expect(main.getByText('Эксперимент запланирован')).toBeVisible();
  });
});
