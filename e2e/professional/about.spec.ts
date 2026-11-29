import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('professional about', () => {
  test('shows the profile, principles and honest growth areas', async ({ page }) => {
    await page.goto('/about');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Мой подход к разработке.');
    await expect(main.getByRole('heading', { level: 2, name: 'Евгений Пархимович' })).toBeVisible();
    await expect(
      main.getByRole('region', { name: 'Как я принимаю решения' }).getByRole('listitem'),
    ).toHaveCount(5);
    await expect(
      main.getByRole('region', { name: 'Над чем работаю' }).getByText('Автотесты'),
    ).toBeVisible();
  });

  test('leads to the contact page', async ({ page }) => {
    await page.goto('/about');
    await page.getByRole('main').getByRole('link', { name: 'Связаться' }).click();

    await expect(page).toHaveURL(/\/contact$/);
  });

  test('renders in English', async ({ page }) => {
    await page.goto('/en/about');

    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
      'My approach to engineering.',
    );
  });

  test('has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/about');

    const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    expect(violations).toEqual([]);
  });
});
