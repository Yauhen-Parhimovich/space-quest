import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { TEXTS } from './space.constants.ts';

/**
 * Считает WebGL-контексты страницы: созданные и освобождённые (событие `webglcontextlost`).
 * Счётчики пишутся в `data-webgl-created` / `data-webgl-released` корневого элемента.
 */
function countWebglContexts(): void {
  const original: unknown = Reflect.get(HTMLCanvasElement.prototype, 'getContext');
  if (typeof original !== 'function') {
    return;
  }
  const seen = new WeakSet<HTMLCanvasElement>();
  const counter = { created: 0, released: 0 };

  function publish(): void {
    document.documentElement.dataset['webglCreated'] = String(counter.created);
    document.documentElement.dataset['webglReleased'] = String(counter.released);
  }

  function handleLost(): void {
    counter.released += 1;
    publish();
  }

  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    value(this: HTMLCanvasElement, contextId: string, ...rest: unknown[]): unknown {
      const context: unknown = Reflect.apply(original, this, [contextId, ...rest]);
      if (context !== null && contextId.includes('webgl') && !seen.has(this)) {
        seen.add(this);
        counter.created += 1;
        this.addEventListener('webglcontextlost', handleLost);
        publish();
      }
      return context;
    },
  });
}

async function readCounter(page: Page, name: string): Promise<number> {
  return Number(await page.locator('html').getAttribute(`data-webgl-${name}`));
}

/** Галактика → корабль → назад, `rounds` раз подряд (рекурсия: шаги строго по очереди). */
async function visitShip(page: Page, rounds: number): Promise<void> {
  if (rounds === 0) {
    return;
  }
  await page.getByRole('link', { name: TEXTS.nav.ship }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.planned.ship.title);
  await expect(page.locator('.ship-chase-view canvas')).toHaveCount(1);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.galaxy.title);
  await visitShip(page, rounds - 1);
}

// Сцены Space — нарисованные кадры и 2D-холст полёта, WebGL берёт только проба возможностей
// устройства при открытии экрана. Проба должна сразу отдавать контекст, иначе контексты копятся до
// сборки мусора, и после ~16 браузер начнёт отнимать их у страницы.
test('scene changes release webgl contexts', async ({ page }) => {
  const rounds = 10;
  await page.addInitScript(countWebglContexts);
  // Без перелётов: переходы мгновенные, тест быстрый.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');

  await visitShip(page, rounds);

  const created = await readCounter(page, 'created');
  const released = await readCounter(page, 'released');
  expect(created).toBeGreaterThan(0);
  // На карте галактики живых контекстов не остаётся.
  expect(created - released).toBeLessThanOrEqual(1);
});
