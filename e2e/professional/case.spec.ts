import { expect, test } from '@playwright/test';

test.describe('professional case study', () => {
  test('opens from the catalogue on the brief layer', async ({ page }) => {
    await page.goto('/projects');
    const catalogue = page.getByRole('region', { name: 'Каталог кейсов' });

    await catalogue.getByRole('link', { name: 'API Independence' }).click();

    await expect(page).toHaveURL(/\/projects\/api-independence$/);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('API Independence');
    await expect(main.getByRole('tab', { name: '01 · Обзор' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(main.getByRole('heading', { name: 'Мой подход' })).toBeVisible();
  });

  test('walks the layers and keeps the layer in the hash', async ({ page }) => {
    await page.goto('/projects/api-independence');
    const main = page.getByRole('main');
    await expect(main.getByRole('tab', { name: '01 · Обзор' })).toBeVisible();

    await main.getByRole('button', { name: /Понять инженерное решение/u }).click();
    await expect(page).toHaveURL(/#engineering$/);
    await expect(main.getByRole('heading', { name: 'Доказательства' })).toBeVisible();
    await expect(main.getByText('Подтверждено').first()).toBeVisible();

    await main.getByRole('tab', { name: '02 · Инженерный разбор' }).press('ArrowRight');
    await expect(page).toHaveURL(/#explore$/);
    await expect(main.getByRole('heading', { name: 'Contract Drift' })).toBeVisible();
    await expect(main.getByText('SYNTHETIC').first()).toBeVisible();
  });

  test('deep-links straight into a layer', async ({ page }) => {
    await page.goto('/projects/complex-configuration#explore');
    const main = page.getByRole('main');

    await expect(main.getByRole('tab', { name: '03 · Интерактивно' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // Кейс открывается миссией в Space (флаг `spaceEnabled`).
    const missionLinks = await page.getByRole('link', { name: /Открыть как миссию/u }).all();
    expect(missionLinks.length).toBeGreaterThan(0);
    await Promise.all(
      missionLinks.map((link) => expect(link).toHaveAttribute('href', '/space/mission/G-02')),
    );
  });

  test('links the case meta to its working sandboxes', async ({ page }) => {
    await page.goto('/projects/complex-configuration');
    const meta = page.getByRole('complementary', { name: 'Навигация по кейсу' });

    await expect(meta.getByText('Нет', { exact: true })).toHaveCount(0);
    await expect(meta.getByRole('link', { name: 'Песочница G-02' })).toHaveAttribute(
      'href',
      '/lab/complex-configuration',
    );
    await meta.getByRole('link', { name: 'Песочница L09' }).click();
    await expect(page).toHaveURL(/\/lab\/matrix-invariants$/);
  });

  test('says honestly when a case has no approved sandbox', async ({ page }) => {
    await page.goto('/projects/barry#explore');

    await expect(page.getByText('Песочница пока не утверждена')).toBeVisible();
  });

  test('serves the English version and a 404 for unknown cases', async ({ page }) => {
    await page.goto('/en/projects/api-independence');
    await expect(page.getByRole('tab', { name: '02 · Engineering' })).toBeVisible();

    const response = await page.goto('/projects/unknown-case');
    expect(response?.status()).toBe(404);
  });
});
