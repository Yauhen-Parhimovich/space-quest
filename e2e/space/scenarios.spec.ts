import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

import { TEXTS } from './space.constants.ts';

/** Панель выбранной системы: в 3D и Lite — перелёт, в 2D — переход. */
async function openSelectedSystem(page: Page): Promise<void> {
  await page
    .getByRole('button', { name: TEXTS.galaxy.fly })
    .or(page.getByRole('link', { name: TEXTS.galaxy.go }))
    .click();
}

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
      .getByRole('list', { name: TEXTS.galaxy.sceneLabel })
      .getByRole('button', { name: 'ASTERION' })
      .click();
    await openSelectedSystem(page);
    // Один экран для Asterion: сектор станции открывает саму станцию.
    await expect(page).toHaveURL(/\/space\/station$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.planned.station.title);

    await page.getByRole('link', { name: TEXTS.station.openBay }).click();
    await page.getByRole('link', { name: TEXTS.station.openExperiment }).first().click();
    await expect(page.getByRole('region', { name: TEXTS.station.lab.sandboxLabel })).toBeVisible();

    await page.getByRole('link', { name: TEXTS.nav.architecture }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      TEXTS.planned.architecture.title,
    );
  });

  test('the creative wing opens its sandbox from the station', async ({ page }) => {
    await page.goto('station');
    await page
      .getByRole('button', { name: TEXTS.planned['station-creative'].title })
      .last()
      .click();
    await page.getByRole('link', { name: TEXTS.station.openBay }).click();
    await expect(page).toHaveURL(/\/station\/creative$/);

    await page.getByRole('link', { name: TEXTS.station.openExperiment }).click();
    await expect(page).toHaveURL(/\/station\/lab\/L13$/);
    await expect(page.locator('.nebula-preview canvas')).toBeVisible();
  });

  test('a mission switches to the same case in professional', async ({ page }) => {
    await page.goto('mission/G-01');

    await expect(page.getByRole('link', { name: TEXTS.mission.toProfessional })).toHaveAttribute(
      'href',
      /\/projects\/[\w-]+$/,
    );
  });

  test('the explore layer of a mission leads to its sandbox', async ({ page }) => {
    await page.goto('mission/G-01');
    await page
      .locator('.mission-screen__row')
      .getByRole('button', { name: TEXTS.mission.layers.explore })
      .click();

    await page.locator('.mission-screen__labs').getByRole('link').first().click();
    await expect(page).toHaveURL(/\/station\/lab\/L\d+$/);
  });

  // Метки в полосе между карточками верхнего ряда раньше перехватывал пустой ряд (живая проверка).
  test('scene labels next to the top cards take clicks', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('mission/G-01');
    await page
      .locator('.mission-screen__scene')
      .getByRole('button', { name: TEXTS.mission.layers.challenge })
      .click();
    await expect(page.locator('#mission-challenge-title')).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto('./');
    await page.locator('.galaxy-screen__scene').getByRole('button', { name: 'HELIX' }).click();
    await expect(page.locator('.galaxy-screen__panel')).toContainText('HELIX');
  });

  test('a mission hologram is described by the «what you see» line', async ({ page }) => {
    await page.goto('mission/G-01');
    const seeing = page.locator('.mission-screen__seeing');

    await expect(seeing).toContainText(TEXTS.mission.seeing);
    await expect(
      page.getByRole('img', { name: TEXTS.mission.hologramAlt }),
    ).toHaveAccessibleDescription(/\S{3,}/);
  });

  test('without webgl the map falls back to 2d and stays usable', async ({ page }) => {
    await page.addInitScript(disableWebgl);
    await page.goto('./');

    // Карта — нарисованный кадр: без WebGL она та же, только без кольца и дуги перелёта.
    await expect(page.getByText(TEXTS.galaxy.hintFlat)).toBeVisible();
    await page
      .getByRole('list', { name: TEXTS.galaxy.sceneLabel })
      .getByRole('button', { name: 'HELIX' })
      .click();
    await page.getByRole('link', { name: TEXTS.galaxy.go }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('HELIX');
  });

  test('on a slow device the visitor switches the scenes to 2d by hand', async ({ page }) => {
    await page.goto('journal');
    const graphics = page.getByRole('group', { name: TEXTS.graphics.title });
    await graphics.getByRole('radio', { name: /^2D/ }).check({ force: true });
    await expect(graphics.getByRole('status')).toHaveText(
      `${TEXTS.graphics.current}: ${TEXTS.graphics.modes['2d']}`,
    );

    await page.goto('./');
    await expect(page.getByRole('link', { name: TEXTS.galaxy.go })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('link', { name: TEXTS.galaxy.go })).toBeVisible();
    await page.goto('journal');
    await expect(graphics.getByRole('radio', { name: /^2D/ })).toBeChecked();
  });

  test('keyboard with reduced motion opens a system without the pointer', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');

    const nexus = page
      .getByRole('list', { name: TEXTS.galaxy.sceneLabel })
      .getByRole('button', { name: 'NEXUS' });
    await nexus.focus();
    await page.keyboard.press('Enter');
    await expect(nexus).toHaveAttribute('aria-pressed', 'true');
    // reduced motion: дуга не рисуется, система открывается сразу (в 2D — ссылкой).
    await page
      .getByRole('button', { name: TEXTS.galaxy.fly })
      .or(page.getByRole('link', { name: TEXTS.galaxy.go }))
      .focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('NEXUS');
    await expect(page.locator('.cinematic-layer')).toHaveCount(0);
  });

  test('a returning visitor gets the local progress back', async ({ page }) => {
    await page.goto('sector/forge');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');

    await page.goto('./');
    await page.reload();
    await expect(page.getByText(new RegExp(`${TEXTS.galaxy.visited}\\s*1/`))).toBeVisible();
  });
});

/** Режим графики до открытия страницы — как ручной выбор посетителя в прошлый визит. */
async function preferRenderMode(page: Page, preference: string): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem('dev-quest:space:render', value);
  }, preference);
}

// Итог исследования (10.S5): из журнала до 100%, дальше — к карте.
test('the journal opens the summary so far, which leads back to the map', async ({ page }) => {
  await page.goto('journal');
  await page.getByRole('link', { name: TEXTS.finale.partial.title }).click();
  await expect(page).toHaveURL(/\/journal\/summary$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.finale.partial.title);

  await page.getByRole('link', { name: TEXTS.finale.explore }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.galaxy.title);
});

// Живой фон (9.R16): в «Полном» карта рисуется WebGL-холстом поверх картинки, в 2D — статика.
test.describe('live backdrop', () => {
  test('the full mode draws the map on a live canvas', async ({ page }) => {
    await preferRenderMode(page, '3d');
    await page.goto('./');

    await expect(page.locator('.painted-backdrop canvas')).toHaveClass(/live-backdrop--ready/, {
      timeout: 15_000,
    });
  });

  test('the journal blurs its live planet under the panels', async ({ page }) => {
    await preferRenderMode(page, '3d');
    await page.goto('./journal');

    await expect(page.locator('.painted-backdrop--blurred canvas')).toHaveClass(
      /live-backdrop--ready/,
      { timeout: 15_000 },
    );
  });

  test('2d keeps the static picture without a canvas', async ({ page }) => {
    await preferRenderMode(page, '2d');
    await page.goto('./');

    await expect(page.locator('.painted-backdrop--loaded')).toBeVisible();
    await expect(page.locator('.painted-backdrop canvas')).toHaveCount(0);
  });

  // 10.A2: экран без движка сцены не пересоздаётся, но режим из HUD применяется сразу.
  test('switching to 2d on an open screen applies without leaving it', async ({ page }) => {
    await preferRenderMode(page, '3d');
    await page.goto('station');
    const hint = page.locator('.station-screen__hint');
    await expect(hint).not.toContainText(TEXTS.station.hintFlat);

    await page
      .getByRole('group', { name: TEXTS.sceneMode })
      .getByRole('radio', { name: '2D', exact: true })
      .check({ force: true });

    await expect(page).toHaveURL(/\/station$/);
    await expect(hint).toContainText(TEXTS.station.hintFlat);
    await expect(page.locator('.painted-backdrop canvas')).toHaveCount(0);
  });
});

/** Элемент не перекрыт: точка в его центре попадает в него самого, а не в таб-бар поверх. */
async function checkOnTop(page: Page, selector: string): Promise<boolean[]> {
  return page.locator(selector).evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return hit !== null && element.contains(hit);
    }),
  );
}

// 10.A4: на телефоне экран миссии — ровно окно над таб-баром, ряд слоёв не уходит под него.
test.describe('mobile mission', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true });

  test('the layer chips stay above the tab bar, a long layer scrolls in its panel', async ({
    page,
  }) => {
    await page.goto('mission/G-01');
    const chips = '.mission-screen__row .hud-row-chip';
    await expect(page.locator(chips).first()).toBeVisible();
    expect((await checkOnTop(page, chips)).slice(0, 2)).toEqual([true, true]);

    await page.locator(chips).nth(1).click();

    const panel = page.locator('.mission-screen__panel');
    await expect(panel).toContainText(TEXTS.mission.layers.engineering);
    expect((await checkOnTop(page, chips)).slice(0, 2)).toEqual([true, true]);
    const text = page.locator('.mission-screen__panel-body');
    expect(await text.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(
      true,
    );
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
      await page.evaluate(() => window.innerHeight),
    );
  });
});

// 10.S6: в таб-баре четыре раздела и «Ещё», остальное — в листе.
test.describe('mobile nav', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true });

  test('the tab bar fits without scrolling, the sheet holds the rest', async ({ page }) => {
    await page.goto('station');
    const nav = page.getByRole('navigation', { name: TEXTS.navLabel });
    const more = nav.getByRole('button', { name: TEXTS.more.title });
    await expect(nav.getByRole('listitem')).toHaveCount(5);
    // Узкий телефон: подписи целиком внутри своих пунктов.
    await page.setViewportSize({ width: 360, height: 844 });
    const fits = await page.locator('.space-shell__nav-label:visible').evaluateAll((labels) =>
      labels.map((label) => {
        const item = label.parentElement?.getBoundingClientRect();
        const box = label.getBoundingClientRect();
        return item !== undefined && box.left >= item.left && box.right <= item.right;
      }),
    );
    expect(fits).toEqual([true, true, true, true, true]);

    await more.click();
    const sheet = page.getByRole('dialog', { name: TEXTS.more.title });
    await expect(sheet).toBeVisible();
    await sheet.getByText(TEXTS.graphics.options['2d'].name, { exact: true }).click();
    await expect(
      sheet.getByRole('radio', { name: TEXTS.graphics.options['2d'].name }),
    ).toBeChecked();
    await sheet.getByRole('button', { name: TEXTS.sound.toggle }).click();
    await expect(sheet.getByRole('button', { name: TEXTS.sound.toggle })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);

    // Esc закрывает лист, а не уводит со станции на карту; фокус возвращается на «Ещё».
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/space\/station$/);
    await expect(more).toBeFocused();

    await more.click();
    await sheet.getByRole('link', { name: TEXTS.nav.architecture }).click();
    await expect(page).toHaveURL(/\/space\/architecture$/);
    await expect(sheet).toBeHidden();
    await expect(page.locator('.space-shell__title')).toHaveText(TEXTS.nav.architecture);
  });
});

// 10.A5: на десктопе панели свободного полёта стоят в полях экрана — не на рейле и не у края окна.
test('the ship panels stay inside the screen in 2d on desktop', async ({ page }) => {
  await preferRenderMode(page, '2d');
  await page.goto('ship');
  await expect(page.locator('.ship-screen--flat')).toBeVisible();

  const screen = await page.locator('.ship-screen').boundingBox();
  const panels = ['.ship-screen__pilot', '.ship-screen__scanner', '.ship-screen__course'];
  const boxes = await Promise.all(panels.map((selector) => page.locator(selector).boundingBox()));
  expect(screen).not.toBeNull();
  for (const box of boxes) {
    expect(box).not.toBeNull();
    if (screen !== null && box !== null) {
      expect(box.x).toBeGreaterThanOrEqual(screen.x);
      expect(box.x + box.width).toBeLessThanOrEqual(screen.x + screen.width);
    }
  }
  expect((await checkOnTop(page, '.ship-screen__console .app-button')).every(Boolean)).toBe(true);
});

/** Перелёт к HELIX в Lite на остановленных часах: слой ролика на экране, отсчёт пошёл. */
async function startFlight(page: Page): Promise<Locator> {
  await preferRenderMode(page, 'lite');
  await page.clock.install();
  await page.goto('./');
  await page
    .getByRole('list', { name: TEXTS.galaxy.sceneLabel })
    .getByRole('button', { name: 'HELIX' })
    .click();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.getByRole('button', { name: TEXTS.galaxy.fly }).click();
  const layer = page.locator('.cinematic-layer');
  await expect(layer).toBeAttached();
  // Первые кадры ролика: старт отсчёта; дальше время прыжками, без отрисовки каждого кадра.
  await page.clock.runFor(100);
  return layer;
}

/** Экран станции в Lite на остановленных часах: ролик с него идёт, только пока тест крутит время. */
async function openStation(page: Page, path: string): Promise<void> {
  await preferRenderMode(page, 'lite');
  await page.clock.install();
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

// Киношный перелёт (10.S9b, 10.S9c): ролик поверх приложения приводит на станцию, фокус — на её
// заголовке. Время страницы — на часах Playwright: на CI кадр Lite может идти секундами, а
// остановленные часы держат слой, пока тест не прокрутит время сам.
test.describe('cinematic flight', () => {
  test('flies from the map to the station and announces the arrival', async ({ page }) => {
    const layer = await startFlight(page);
    await page.clock.fastForward(3000);
    await expect(layer).toBeAttached();
    await page.clock.fastForward(3000);

    await expect(layer).toHaveCount(0);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText('HELIX');
    await expect(heading).toBeFocused();
    await expect(page.getByText(`${TEXTS.galaxy.arrival}: HELIX`)).toBeAttached();
  });

  // Esc пропускает ролик к прибытию (на 1,2 с без пропуска корабль ещё в полёте) и не уводит назад
  // на карту.
  test('skips to the arrival on Esc', async ({ page }) => {
    const layer = await startFlight(page);
    await page.keyboard.press('Escape');
    await page.clock.runFor(100);
    await page.clock.fastForward(1000);

    await expect(layer).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('HELIX');
  });

  // Отлёт на карту (10.S9d): Esc со станции — короткий ролик, карта с этой станцией в фокусе.
  test('flies back to the map from the station', async ({ page }) => {
    await openStation(page, 'sector/helix');
    await page.keyboard.press('Escape');
    const layer = page.locator('.cinematic-layer');
    await expect(layer).toBeAttached();
    await page.clock.runFor(100);
    await page.clock.fastForward(1500);

    await expect(layer).toHaveCount(0);
    await expect(page).toHaveURL(/\?system=helix$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.galaxy.title);
  });

  // Станция → станция через навигацию — тот же перелёт от текущей станции; «Назад» браузера —
  // без ролика, иначе история получила бы лишнюю запись.
  test('flies from one station to another and goes back without a cinematic', async ({ page }) => {
    await openStation(page, 'sector/helix');
    await page.getByRole('link', { name: TEXTS.nav.station }).click();
    const layer = page.locator('.cinematic-layer');
    await expect(layer).toBeAttached();
    await page.clock.runFor(100);
    await page.clock.fastForward(3000);
    await page.clock.fastForward(3000);

    await expect(layer).toHaveCount(0);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText(TEXTS.planned.station.title);
    await expect(heading).toBeFocused();

    await page.goBack();
    await expect(heading).toHaveText('HELIX');
    await expect(layer).toHaveCount(0);
  });

  test('opens the station at once with cinematic flights turned off', async ({ page }) => {
    await preferRenderMode(page, 'lite');
    await page.goto('journal');
    await page
      .getByRole('checkbox', { name: TEXTS.graphics.cinematic.name })
      .uncheck({ force: true });
    await page.getByRole('link', { name: TEXTS.nav.galaxy }).click();
    await page
      .getByRole('list', { name: TEXTS.galaxy.sceneLabel })
      .getByRole('button', { name: 'HELIX' })
      .click();
    await page.getByRole('button', { name: TEXTS.galaxy.fly }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('HELIX');
    await expect(page.locator('.cinematic-layer')).toHaveCount(0);
  });
});
