import { expect, test } from '@playwright/test';

test.describe('professional experience', () => {
  test('lists roles newest first with the current one marked', async ({ page }) => {
    await page.goto('/experience');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Путь в инженерию.');
    const roles = main.getByRole('article');
    await expect(roles).toHaveCount(3);
    await expect(roles.getByRole('heading', { level: 3 })).toHaveText([
      'Mindtech Development',
      'Webcost',
      'Success Craft',
    ]);
    await expect(roles.first().getByText('Сейчас')).toBeVisible();
    await expect(roles.nth(2).getByText('7 месяцев')).toBeVisible();
  });

  test('shows the scope of authority only where it is confirmed', async ({ page }) => {
    await page.goto('/experience');
    const roles = page.getByRole('main').getByRole('article');

    await expect(roles.first().getByRole('heading', { name: 'Зона полномочий' })).toBeVisible();
    await expect(roles.nth(1).getByRole('heading', { name: 'Зона полномочий' })).toHaveCount(0);
  });

  test('links the current role to its cases', async ({ page }) => {
    await page.goto('/experience');
    const current = page.getByRole('article', { name: 'Mindtech Development' });

    await current.getByRole('link', { name: 'API Independence' }).click();
    await expect(page).toHaveURL(/\/projects\/api-independence$/);
  });

  test('leads to the resume', async ({ page }) => {
    await page.goto('/experience');
    await page.getByRole('main').getByRole('link', { name: 'Полное резюме' }).click();

    await expect(page).toHaveURL(/\/resume$/);
  });

  test('renders in English', async ({ page }) => {
    await page.goto('/en/experience');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('The path into engineering.');
    await expect(main.getByText('December 2022 — present')).toBeVisible();
  });
});
