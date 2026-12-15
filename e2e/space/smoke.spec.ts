import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Панель выбранной системы: в 3D и Lite — перелёт, в 2D — переход. */
async function openSelectedSystem(page: Page): Promise<void> {
  await page
    .getByRole('button', { name: 'Лететь к системе' })
    .or(page.getByRole('link', { name: 'Перейти к системе' }))
    .click();
}

// baseURL указывает на `/space/`, поэтому пути относительные.
test('space shell loads the galaxy map', async ({ page }) => {
  await page.goto('./');

  await expect(page).toHaveTitle('Dev Quest Space');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Карта галактики');
});

test('a sector opens by deep link and leads to professional', async ({ page }) => {
  await page.goto('sector/helix');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('HELIX');
  await page
    .getByRole('region', { name: /Миссии/ })
    .getByRole('button', { name: 'Компетенции' })
    .click();
  await expect(page.getByRole('link', { name: 'Открыть раздел в Professional' })).toHaveAttribute(
    'href',
    '/expertise',
  );
});

test('global navigation and fallback route', async ({ page }) => {
  await page.goto('lost/signal');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Здесь пусто');

  await page.getByRole('link', { name: 'К карте галактики' }).click();
  await expect(page).toHaveURL(/\/space\/$/);

  await page.getByRole('link', { name: 'Терминал' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Терминал');
});

test('galaxy scene leads to a sector and on to a mission', async ({ page }) => {
  await page.goto('./');

  await page
    .getByRole('list', { name: 'Карта галактики' })
    .getByRole('button', { name: 'FORGE' })
    .click();
  await openSelectedSystem(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');

  await page
    .getByRole('list', { name: 'Обзор системы FORGE' })
    .getByRole('button', { name: 'API Independence' })
    .click();
  await page.getByRole('link', { name: 'Открыть миссию' }).click();
  await expect(page).toHaveURL(/\/space\/mission\/G-01$/);
});

test('free flight plots a course and returns to the nearest system', async ({ page }) => {
  await page.goto('ship');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Свободный полёт');

  await page.keyboard.down('KeyD');
  await page.waitForTimeout(300);
  await page.keyboard.up('KeyD');

  await page.getByRole('region', { name: 'Курс' }).getByRole('button', { name: 'RELAY' }).click();
  await expect(page.getByText('Корабль у системы RELAY')).toBeVisible();

  await page.getByRole('button', { name: 'Скан' }).click();
  await expect(page.getByText('Scanner / Данные сканера / Communication Array')).toBeVisible();
  await expect(page.getByRole('link', { name: /Открыть систему/ })).toHaveAttribute(
    'href',
    /\/sector\/relay$/,
  );

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/space\/\?system=relay$/);
  await expect(
    page.getByRole('region', { name: 'Системы' }).getByRole('button', { name: 'RELAY' }),
  ).toBeFocused();
});

test('free flight fits a mobile viewport and keeps the course above navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('ship');

  const course = page.getByRole('region', { name: 'Курс' });
  const navigation = page.getByRole('navigation', { name: 'Навигация по Space' });
  await expect(course).toBeVisible();
  const courseBox = await course.boundingBox();
  const navigationBox = await navigation.boundingBox();
  if (courseBox === null || navigationBox === null) {
    throw new Error('Flight controls or navigation are missing');
  }
  expect(courseBox.y + courseBox.height).toBeLessThanOrEqual(navigationBox.y);

  const size = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    scrollWidth: document.body.scrollWidth,
    scrollHeight: document.body.scrollHeight,
  }));
  expect(size.scrollWidth).toBe(size.width);
  expect(size.scrollHeight).toBe(size.height);

  await course.getByRole('button', { name: 'FORGE' }).click();
  await expect(page.getByText('Корабль у системы FORGE')).toBeVisible();
  await page.getByRole('button', { name: 'Скан' }).click();
  await expect(page.getByRole('link', { name: /Открыть систему/ })).toBeVisible();
});
