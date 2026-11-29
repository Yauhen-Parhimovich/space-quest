import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** Пользовательские сценарии из IA §4 «Сценарии и состояния», проходятся только через UI. */

function getNav(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Основная навигация' });
}

test.describe('professional user journeys', () => {
  test('recruiter reaches the resume and a contact without the universe', async ({ page }) => {
    const universeRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/universe')) {
        universeRequests.push(request.url());
      }
    });

    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: 'Резюме' }).click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.getByRole('link', { name: 'Скачать PDF' })).toBeVisible();

    await page.getByRole('banner').getByRole('link', { name: 'Контакт' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('link', { name: 'Написать письмо' })).toBeVisible();

    await expect(page.locator('canvas')).toHaveCount(0);
    expect(universeRequests).toEqual([]);
  });

  test('CTO walks a case through every layer to the competency map', async ({ page }) => {
    await page.goto('/projects');
    await page
      .getByRole('region', { name: 'Каталог кейсов' })
      .getByRole('link', { name: 'API Independence' })
      .click();
    const main = page.getByRole('main');

    await main.getByRole('tab', { name: '02 · Инженерный разбор' }).click();
    await expect(page).toHaveURL(/#engineering$/);
    await expect(main.getByRole('heading', { name: 'Доказательства' })).toBeVisible();
    await expect(main.getByText('Каждое утверждение помечено статусом проверки.')).toBeVisible();

    await main.getByRole('tab', { name: '03 · Интерактивно' }).click();
    await expect(page).toHaveURL(/#explore$/);
    await expect(main.getByText('SYNTHETIC').first()).toBeVisible();

    await getNav(page).getByRole('link', { name: 'Компетенции' }).click();
    await expect(page).toHaveURL(/\/expertise$/);
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('client sees the honest status of a personal project before contacting', async ({
    page,
  }) => {
    await page.goto('/');
    await getNav(page).getByRole('link', { name: 'Проекты' }).click();
    const catalogue = page.getByRole('region', { name: 'Каталог кейсов' });

    await catalogue.getByRole('button', { name: 'Личные проекты' }).click();
    await expect(page).toHaveURL(/\?kind=independent$/);
    await catalogue.getByRole('link', { name: 'Client Booking' }).click();

    await expect(page).toHaveURL(/\/projects\/client-booking$/);
    await expect(page.getByRole('main').getByText('Статус уточняется').first()).toBeVisible();

    await page.getByRole('banner').getByRole('link', { name: 'Контакт' }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('direct links open the target without an intermediate screen', async ({ page }) => {
    const response = await page.goto('/en/projects/complex-configuration#engineering');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('tab', { name: '02 · Engineering' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page.goto('/projects?kind=engineering');
    await expect(
      page.getByRole('region', { name: 'Каталог кейсов' }).getByRole('listitem'),
    ).toHaveCount(6);
  });

  test('a shared page carries the locale share card', async ({ page, request }) => {
    await page.goto('/en/projects');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toMatch(/\/og\/en\.png$/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    const card = await request.get('/og/en.png');
    expect(card.headers()['content-type']).toBe('image/png');
  });
});
