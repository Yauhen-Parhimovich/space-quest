import { expect, test } from '@playwright/test';

test.describe('professional expertise', () => {
  test('opens on the first direction with its evidence', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    const map = main.getByRole('radiogroup', { name: 'Направления компетенций' });

    await expect(map.getByRole('radio', { name: 'Архитектура' })).toBeChecked();
    const proof = main.getByRole('region', { name: 'Архитектура' });
    await expect(proof.getByText('Модели данных')).toBeVisible();
    await proof.getByRole('link', { name: 'API Independence' }).click();
    await expect(page).toHaveURL(/\/projects\/api-independence$/);
  });

  test('a click on a direction updates the proof panel and the hash', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    await expect(main.getByRole('radio', { name: 'Архитектура' })).toBeChecked();

    await main.getByRole('radio', { name: 'Языки' }).click();

    await expect(page).toHaveURL(/#languages$/);
    const proof = main.getByRole('region', { name: 'Языки' });
    await expect(proof.getByText('TypeScript', { exact: true })).toBeVisible();
  });

  test('arrows move the selection across the map', async ({ page }) => {
    await page.goto('/expertise');
    const main = page.getByRole('main');
    // The hash only changes once the page is hydrated.
    await main.getByRole('radio', { name: 'Языки' }).click();
    await expect(page).toHaveURL(/#languages$/);

    await page.keyboard.press('ArrowRight');
    await expect(main.getByRole('radio', { name: 'Фреймворки' })).toBeFocused();
    await expect(page).toHaveURL(/#frameworks$/);

    await page.keyboard.press('Home');
    await expect(main.getByRole('radio', { name: 'Архитектура' })).toBeChecked();
    await page.keyboard.press('ArrowLeft');
    await expect(main.getByRole('radio', { name: '3D и графика' })).toBeChecked();
  });

  test('deep-links into a direction without cases', async ({ page }) => {
    await page.goto('/expertise#graphics');
    const proof = page.getByRole('main').getByRole('region', { name: '3D и графика' });

    await expect(proof.getByText('Публичных кейсов по этому направлению пока нет.')).toBeVisible();
  });

  test('lists every direction as a non-interactive alternative', async ({ page }) => {
    await page.goto('/expertise');
    const index = page.getByRole('region', { name: 'Все направления списком' });

    await expect(index.getByRole('heading', { level: 3 })).toHaveCount(16);
    await expect(index.getByText('Развитие').first()).toBeVisible();
  });

  test('renders in English', async ({ page }) => {
    await page.goto('/en/expertise');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Engineering map.');
    await expect(page.getByRole('radio', { name: 'Architecture' })).toBeChecked();
  });
});
