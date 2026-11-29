import { expect, test } from '@playwright/test';

// baseURL указывает на `/universe/`, поэтому пути относительные.
test('universe shell loads the galaxy map', async ({ page }) => {
  await page.goto('./');

  await expect(page).toHaveTitle('Dev Quest Universe');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Карта галактики');
});

test('a sector opens by deep link and leads to professional', async ({ page }) => {
  await page.goto('sector/helix');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('HELIX');
  await expect(page.getByRole('link', { name: 'Открыть раздел в Professional' })).toHaveAttribute(
    'href',
    '/expertise',
  );
});

test('global navigation and fallback route', async ({ page }) => {
  await page.goto('lost/signal');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Здесь пусто');

  await page.getByRole('link', { name: 'К карте галактики' }).click();
  await expect(page).toHaveURL(/\/universe\/$/);

  await page.getByRole('link', { name: 'Терминал' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Терминал');
});

test('galaxy scene leads to a sector and on to a mission', async ({ page }) => {
  await page.goto('./');

  await page
    .getByRole('list', { name: 'Карта галактики' })
    .getByRole('button', { name: 'FORGE' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');

  await page
    .getByRole('list', { name: 'Обзор системы FORGE' })
    .getByRole('button', { name: 'API Independence' })
    .click();
  await expect(page).toHaveURL(/\/universe\/mission\/G-01$/);
});
