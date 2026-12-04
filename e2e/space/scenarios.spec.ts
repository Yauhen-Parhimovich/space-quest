import { expect, test } from '@playwright/test';

/** Браузер без WebGL: любой запрос webgl-контекста возвращает `null`, как на слабом устройстве. */
function disableWebgl(): void {
  const original: unknown = Reflect.get(HTMLCanvasElement.prototype, 'getContext');
  if (typeof original !== 'function') {
    return;
  }
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    value(this: HTMLCanvasElement, contextId: string, ...rest: unknown[]): unknown {
      return contextId.includes('webgl')
        ? null
        : Reflect.apply(original, this, [contextId, ...rest]);
    },
  });
}

// Сценарии IA §4, которые проходят через Space; baseURL указывает на `/space/`.
test.describe('space user journeys', () => {
  test('developer goes from the galaxy to a station sandbox and the architecture map', async ({
    page,
  }) => {
    await page.goto('./');
    await page
      .getByRole('list', { name: 'Карта галактики' })
      .getByRole('button', { name: 'ASTERION' })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ASTERION');

    await page
      .getByRole('list', { name: 'Обзор системы ASTERION' })
      .getByRole('button', { name: 'Исследовательская станция' })
      .click();
    await expect(page).toHaveURL(/\/space\/station$/);

    await page.getByRole('link', { name: 'Инженерная лаборатория' }).click();
    await page.getByRole('link', { name: 'Запустить песочницу' }).first().click();
    await expect(page.getByRole('region', { name: 'Песочница эксперимента' })).toBeVisible();

    await page.getByRole('link', { name: 'Архитектура' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Архитектура Dev Quest');
  });

  test('a mission switches to the same case in professional', async ({ page }) => {
    await page.goto('mission/G-01');

    await expect(page.getByRole('link', { name: 'Открыть кейс в Professional' })).toHaveAttribute(
      'href',
      /\/projects\/[\w-]+$/,
    );
  });

  test('without webgl the map falls back to 2d and stays usable', async ({ page }) => {
    await page.addInitScript(disableWebgl);
    await page.goto('./');

    await expect(page.locator('.flat-render-host')).toBeVisible();
    await expect(page.locator('.three-render-host')).toHaveCount(0);
    await page
      .getByRole('list', { name: 'Карта галактики' })
      .getByRole('button', { name: 'FORGE' })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');
  });

  test('on a slow device the visitor switches the scenes to 2d by hand', async ({ page }) => {
    await page.goto('journal');
    const graphics = page.getByRole('group', { name: 'Графика' });
    await graphics.getByRole('radio', { name: /^2D/ }).check({ force: true });
    await expect(graphics.getByRole('status')).toHaveText('Сейчас на сценах: 2D');

    await page.goto('./');
    await expect(page.locator('.flat-render-host')).toBeVisible();
    await expect(page.locator('.three-render-host')).toHaveCount(0);

    await page.reload();
    await expect(page.locator('.flat-render-host')).toBeVisible();
    await page.goto('journal');
    await expect(graphics.getByRole('radio', { name: /^2D/ })).toBeChecked();
  });

  test('keyboard with reduced motion opens a system without the pointer', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');

    const forge = page
      .getByRole('list', { name: 'Карта галактики' })
      .getByRole('button', { name: 'FORGE' });
    await forge.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');
  });

  test('a returning visitor gets the local progress back', async ({ page }) => {
    await page.goto('sector/forge');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');

    await page.goto('./');
    await page.reload();
    await expect(page.getByText(/Систем посещено\s*1\//)).toBeVisible();
  });
});
