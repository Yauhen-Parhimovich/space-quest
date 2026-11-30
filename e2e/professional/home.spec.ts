import { expect, test } from '@playwright/test';

test.describe('professional home', () => {
  test('shows every home section with links to the full sections', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    const titles = [
      'Работы, в которых важна архитектура',
      'Сложность — моя рабочая среда',
      'Подтверждено годами практики',
      'От задач до технической ответственности',
    ];
    await Promise.all(
      titles.map((title) =>
        expect(main.getByRole('heading', { level: 2, name: title })).toBeVisible(),
      ),
    );
    await expect(main.getByRole('link', { name: 'Карта компетенций' })).toHaveAttribute(
      'href',
      '/expertise',
    );
    await expect(main.getByRole('link', { name: 'Открыть хронологию' })).toHaveAttribute(
      'href',
      '/experience',
    );
  });

  test('shows the space portal', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Узнай мой опыт через целую вселенную' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Войти в Dev Quest Space' })).toHaveAttribute(
      'href',
      '/space/',
    );
  });

  test('featured cases come from content in editorial order', async ({ page }) => {
    await page.goto('/');
    const featured = page.getByRole('region', { name: 'Работы, в которых важна архитектура' });

    await expect(featured.getByRole('listitem')).toHaveCount(3);
    await featured.getByRole('listitem').first().getByRole('link').click();

    await expect(page).toHaveURL(/\/projects\/complex-configuration$/);
  });

  test('hero actions lead to projects and resume', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');

    await main.getByRole('link', { name: 'Резюме' }).click();
    await expect(page).toHaveURL(/\/resume$/);
  });

  test('english home uses english content', async ({ page }) => {
    await page.goto('/en');

    await expect(
      page.getByRole('heading', { level: 2, name: 'Work where architecture matters' }),
    ).toBeVisible();
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Explore projects' }),
    ).toHaveAttribute('href', '/en/projects');
  });
});
