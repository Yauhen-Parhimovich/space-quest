import { expect, test } from '@playwright/test';

test.describe('professional projects catalogue', () => {
  test('shows featured stories, the full catalogue and the status legend', async ({ page }) => {
    await page.goto('/projects');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toContainText('Решения.');
    const featured = main.getByRole('region', { name: 'Три истории для начала' });
    await expect(featured.getByRole('listitem')).toHaveCount(3);

    const catalogue = main.getByRole('region', { name: 'Каталог кейсов' });
    await expect(catalogue.getByRole('listitem')).toHaveCount(10);
    await expect(catalogue.getByText('10 записей')).toBeVisible();
    await expect(
      main.getByRole('region', { name: 'Что означают статусы' }).getByText('Статус уточняется'),
    ).toBeVisible();
  });

  test('filters by kind and keeps the filter in the URL', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: 'Каталог кейсов' });

    await catalogue.getByRole('button', { name: 'Личные проекты' }).click();

    await expect(page).toHaveURL(/\/projects\?kind=independent$/);
    await expect(catalogue.getByRole('button', { name: 'Личные проекты' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(catalogue.getByRole('listitem')).toHaveCount(4);
    await expect(catalogue.getByText('4 записи')).toBeVisible();
  });

  test('searches and offers a reset when nothing matches', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: 'Каталог кейсов' });
    const search = catalogue.getByRole('searchbox', { name: 'Поиск по проектам' });

    await search.fill('legacy');
    await expect(catalogue.getByRole('listitem')).toHaveCount(1);
    await expect(page).toHaveURL(/q=legacy/);

    await search.fill('несуществующий запрос');
    await expect(catalogue.getByText('Ничего не найдено')).toBeVisible();
    await catalogue.getByRole('button', { name: 'Сбросить фильтры' }).click();

    await expect(page).toHaveURL(/\/projects$/);
    await expect(catalogue.getByRole('listitem')).toHaveCount(10);
  });

  test('restores the state from a direct link', async ({ page }) => {
    await page.goto('/projects?kind=engineering&q=api');
    const catalogue = page.getByRole('region', { name: 'Каталог кейсов' });

    await expect(catalogue.getByRole('searchbox')).toHaveValue('api');
    await expect(catalogue.getByRole('button', { name: 'Инженерные кейсы' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(catalogue.getByRole('listitem')).toHaveCount(1);
  });

  test('english catalogue uses english content', async ({ page }) => {
    await page.goto('/en/projects');

    await expect(page.getByRole('heading', { level: 2, name: 'Case library' })).toBeVisible();
    await expect(page.getByText('10 entries')).toBeVisible();
  });
});
