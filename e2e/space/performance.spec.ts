import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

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

/** Галактика → сектор → назад, `rounds` раз подряд (рекурсия: шаги строго по очереди). */
async function visitSector(page: Page, rounds: number): Promise<void> {
  if (rounds === 0) {
    return;
  }
  await page
    .getByRole('list', { name: 'Карта галактики' })
    .getByRole('button', { name: 'FORGE' })
    .click();
  await page.getByRole('button', { name: 'Лететь к системе' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');
  await expect(page.locator('.three-render-host canvas')).toHaveCount(1);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Карта галактики');
  await visitSector(page, rounds - 1);
}

// Экран сектора создаёт свою 3D-сцену и пробует WebGL (карта галактики — нарисованный кадр, без WebGL). Ушедшая сцена и проба должны сразу
// отдавать контекст, иначе они копятся до сборки мусора, и после ~16 браузер начнёт отнимать
// контексты у живых сцен.
test('scene changes release webgl contexts', async ({ page }) => {
  const rounds = 10;
  await page.addInitScript(countWebglContexts);
  // В CI WebGL программный, и автовыбор дал бы 2D: включаем 3D вручную, как в журнале.
  await page.addInitScript(() => localStorage.setItem('dev-quest:space:render', '3d'));
  // Без перелётов: переходы мгновенные, тест быстрый.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');

  await visitSector(page, rounds);

  // Каждый заход в сектор был в 3D (холст проверен), отката на 2D не было.
  const created = await readCounter(page, 'created');
  const released = await readCounter(page, 'released');
  expect(created).toBeGreaterThanOrEqual(rounds);
  // На карте галактики живых контекстов не остаётся.
  expect(created - released).toBeLessThanOrEqual(1);
});
