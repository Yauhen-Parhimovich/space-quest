import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import contentRu from '@modules/content/generated/ru.json' with { type: 'json' };
import { FlightState } from '@apps/space/flight/flight.enums.ts';

import { TEXTS } from './space.constants.ts';
import { runInOrder } from './space.utils.ts';

/** Панель выбранной системы: в 3D и Lite — перелёт, в 2D — переход. */
async function openSelectedSystem(page: Page): Promise<void> {
  await page
    .getByRole('button', { name: TEXTS.galaxy.fly })
    .or(page.getByRole('link', { name: TEXTS.galaxy.go }))
    .click();
}

// baseURL указывает на `/space/`, поэтому пути относительные.
test('space shell loads the galaxy map', async ({ page }) => {
  await page.goto('./');

  await expect(page).toHaveTitle('Dev Quest Space');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.galaxy.title);
});

test('system labels on the map name the skill behind the code', async ({ page }) => {
  await page.goto('./');

  const scene = page.getByRole('list', { name: TEXTS.galaxy.sceneLabel });
  await Promise.all(
    contentRu.sectors.map(({ name, subtitle }) =>
      expect(scene.getByRole('button', { name: `${name} ${subtitle}` })).toBeAttached(),
    ),
  );
});

test('a sector opens by deep link and leads to professional', async ({ page }) => {
  const expertise = TEXTS.sector.sections.expertise;
  if (expertise === undefined) {
    throw new Error('The expertise section has no title');
  }
  await page.goto('sector/helix');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('HELIX');
  await page
    .getByRole('region', { name: new RegExp(TEXTS.sector.marksTitle) })
    .getByRole('button', { name: expertise.title })
    .click();
  await expect(page.getByRole('link', { name: TEXTS.sector.toProfessional })).toHaveAttribute(
    'href',
    '/expertise',
  );
});

test('global navigation and fallback route', async ({ page }) => {
  await page.goto('lost/signal');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.notFound.title);

  await page.getByRole('link', { name: TEXTS.backToGalaxy }).click();
  await expect(page).toHaveURL(/\/space\/$/);

  await page.getByRole('link', { name: TEXTS.nav.terminal }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.planned.terminal.title);
});

test('galaxy scene leads to a sector and on to a mission', async ({ page }) => {
  await page.goto('./');

  await page
    .getByRole('list', { name: TEXTS.galaxy.sceneLabel })
    .getByRole('button', { name: 'FORGE' })
    .click();
  await openSelectedSystem(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('FORGE');

  await page
    .getByRole('list', { name: `${TEXTS.sector.sceneLabel} FORGE` })
    .getByRole('button', { name: 'API Independence' })
    .click();
  await page.getByRole('link', { name: TEXTS.sector.openMission }).click();
  await expect(page).toHaveURL(/\/space\/mission\/G-01$/);
});

test('free flight plots a course and returns to the nearest system', async ({ page }) => {
  await page.goto('ship');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.planned.ship.title);

  const screen = page.locator('[data-flight]');
  await expect(screen).toHaveAttribute('data-flight', FlightState.IDLE);
  await page.keyboard.down('KeyW');
  await expect(screen).toHaveAttribute('data-flight', FlightState.MANUAL);
  await page.keyboard.up('KeyW');

  await page
    .getByRole('region', { name: TEXTS.ship.courseTitle })
    .getByRole('button', { name: 'RELAY' })
    .click();
  await expect(page.getByText(`${TEXTS.ship.arrived} RELAY`)).toBeVisible();

  await page.getByRole('button', { name: TEXTS.ship.scan.button }).click();
  await expect(page.getByText(`${TEXTS.ship.scan.eyebrow} / Узел связи`)).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(TEXTS.ship.scan.open) })).toHaveAttribute(
    'href',
    /\/sector\/relay$/,
  );

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/space\/\?system=relay$/);
  await expect(
    page
      .getByRole('region', { name: TEXTS.galaxy.sectorsTitle })
      .getByRole('button', { name: 'RELAY' }),
  ).toBeFocused();
});

test('free flight steers from the ship and docks at a station with Enter', async ({ page }) => {
  await page.goto('ship');
  const screen = page.locator('[data-flight]');
  const dock = page.getByRole('button', { name: TEXTS.ship.dock });
  await expect(dock).toBeDisabled();

  // Поворот на месте не трогает корабль с места, тяга — разгоняет.
  await page.keyboard.down('KeyA');
  await expect(screen).toHaveAttribute('data-flight', FlightState.IDLE);
  await page.keyboard.up('KeyA');
  await page.keyboard.down('ArrowUp');
  await expect(screen).toHaveAttribute('data-flight', FlightState.MANUAL);
  await page.keyboard.up('ArrowUp');

  await page
    .getByRole('region', { name: TEXTS.ship.courseTitle })
    .getByRole('button', { name: 'RELAY' })
    .click();
  await expect(page.getByText(`${TEXTS.ship.arrived} RELAY`)).toBeVisible();
  await expect(dock).toBeEnabled();

  // Enter на кнопке курса нажал бы её — снимаем фокус с кнопки.
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/space\/sector\/relay$/);
});

test('free flight fits a mobile viewport and keeps the course above navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('ship');

  const course = page.getByRole('region', { name: TEXTS.ship.courseTitle });
  const navigation = page.getByRole('navigation', { name: TEXTS.navLabel });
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
  await expect(page.getByText(`${TEXTS.ship.arrived} FORGE`)).toBeVisible();
  await page.getByRole('button', { name: TEXTS.ship.scan.button }).click();
  await expect(page.getByRole('link', { name: new RegExp(TEXTS.ship.scan.open) })).toBeVisible();

  await page.getByRole('button', { name: TEXTS.ship.dock }).click();
  await expect(page).toHaveURL(/\/space\/sector\/forge$/);
});

/** Экраны, у которых после окна сцены стоят блоки HUD: панель выбранного и нижний ряд. */
const hudRoutes = ['./', 'sector/relay', 'station', 'mission/G-01', 'ship'];
const hudViewports = [
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

for (const viewport of hudViewports) {
  test(`hud blocks keep the inset at ${viewport.width} px without side scroll`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await runInOrder(hudRoutes, async (route) => {
      await page.goto(route);
      await expect(page.locator('.scene-backdrop ~ *').last()).toBeVisible();
      const { blocks, clientWidth, scrollWidth, inset } = await page.evaluate(() => {
        const root = document.documentElement;
        const shell = document.querySelector('.space-shell__content');
        return {
          clientWidth: root.clientWidth,
          scrollWidth: root.scrollWidth,
          inset: shell ? Number.parseFloat(getComputedStyle(shell).paddingInlineEnd) : 0,
          blocks: [...document.querySelectorAll('.scene-backdrop ~ *')].map((block) => {
            const { left, right } = block.getBoundingClientRect();
            return { left, right, overflow: block.scrollWidth - block.clientWidth };
          }),
        };
      });
      expect(inset, route).toBeGreaterThan(0);
      expect(scrollWidth, route).toBeLessThanOrEqual(clientWidth);
      for (const { left, right, overflow } of blocks) {
        expect(overflow, route).toBeLessThanOrEqual(0);
        expect(left, route).toBeGreaterThanOrEqual(inset);
        expect(right, route).toBeLessThanOrEqual(clientWidth - inset);
      }
    });
  });
}

/** Экраны с подписями на сцене: они не должны уходить под блоки HUD и за край окна. */
const labelRoutes = [
  './',
  'sector/forge',
  'sector/helix',
  'sector/nexus',
  'sector/relay',
  'station',
  'mission/G-01',
  'mission/G-05',
  'mission/H-01',
];
const labelViewports = [
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 600 },
  { width: 1440, height: 900 },
];

for (const viewport of labelViewports) {
  test(`scene labels stay clear of the hud at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await runInOrder(labelRoutes, async (route) => {
      await page.goto(route);
      await expect(page.locator('.painted-backdrop--loaded')).toBeVisible();
      await expect(page.locator('.hud-scene-label').first()).toBeAttached();
      // Шрифты и панели меняют размеры после первой отрисовки: ждём, пока подписи встанут.
      await expect.poll(() => page.evaluate(findCoveredLabels), { message: route }).toEqual([]);
    });
  });
}

/** Видимые подписи, которые пересекают блок HUD или край окна. */
function findCoveredLabels(): string[] {
  const { clientWidth, clientHeight } = document.documentElement;
  const blocks = [...document.querySelectorAll('[data-scene-hud]')]
    .map((block) => block.getBoundingClientRect())
    .filter(({ width, height }) => width > 2 && height > 2);
  return [...document.querySelectorAll('.hud-scene-label')].flatMap((label) => {
    const { visibility, opacity } = getComputedStyle(label);
    const { left, top, right, bottom } = label.getBoundingClientRect();
    const isShown = visibility === 'visible' && opacity !== '0';
    const isCovered =
      left < 0 ||
      top < 0 ||
      right > clientWidth ||
      bottom > clientHeight ||
      blocks.some(
        (block) =>
          left < block.right && right > block.left && top < block.bottom && bottom > block.top,
      );
    return isShown && isCovered ? [label.textContent.trim()] : [];
  });
}
