import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import contentRu from '@modules/content/generated/ru.json' with { type: 'json' };
import { FlightState } from '@apps/space/flight/flight.enums.ts';

import { findBrokenWords } from '../shared/table.utils.ts';
import { findSmallTargets } from '../shared/touch.utils.ts';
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

/** Низкие окна: главное действие, ряд и пульт не уходят под таб-бар и за край окна (10.Q3). */
const lowViewports = [
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1280, height: 600 },
  { width: 1440, height: 900 },
];
const lowRoutes = ['./', 'sector/forge', 'station', 'mission/G-01', 'ship', 'terminal'];

for (const viewport of lowViewports) {
  test(`actions and rows stay in view at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await runInOrder(lowRoutes, async (route) => {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
      await expect.poll(() => page.evaluate(findHiddenBlocks), { message: route }).toEqual([]);
      const extra = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      expect(extra, route).toBeLessThanOrEqual(0);
    });

    // После скана у прибывшего корабля две кнопки в панели — самая высокая раскладка экрана.
    await page.goto('ship');
    const course = page.getByRole('region', { name: TEXTS.ship.courseTitle });
    await course.getByRole('button', { name: 'FORGE' }).click();
    await expect(page.getByText(`${TEXTS.ship.arrived} FORGE`)).toBeVisible();
    await page.getByRole('button', { name: TEXTS.ship.scan.button }).click();
    await expect(page.getByRole('link', { name: new RegExp(TEXTS.ship.scan.open) })).toBeVisible();
    await expect.poll(() => page.evaluate(findHiddenBlocks), { message: 'scan' }).toEqual([]);
  });
}

test('only the text of a low station panel scrolls, from the keyboard too', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('station');
  const text = page.locator('.hud-selected-panel__body');
  await expect(text).toHaveAttribute('tabindex', '0');
  await text.focus();
  await page.keyboard.press('End');
  await expect(page.locator('.station-screen__summary')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.hud-selected-panel__actions a').last()).toBeInViewport({ ratio: 1 });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(text).not.toHaveAttribute('tabindex');
});

for (const viewport of [
  { width: 360, height: 740 },
  { width: 1280, height: 600 },
]) {
  test(`a long mission layer fades and scrolls from the keyboard at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('mission/G-01');
    const text = page.locator('.mission-screen__panel-body');
    await expect(text).toHaveAttribute('tabindex', '0');
    await expect(text).not.toHaveCSS('mask-image', 'none');
    // Видно хотя бы несколько строк, а не одну полоску под заголовком.
    expect(await text.evaluate((element) => element.clientHeight)).toBeGreaterThan(140);

    await text.focus();
    await page.keyboard.press('End');
    await expect(page.locator('.mission-screen__block').last()).toBeInViewport({ ratio: 0.3 });
    await expect.poll(() => text.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

    // Новый слой открывается с начала; короткий — без остановки Tab.
    await page.locator('.mission-screen__row .hud-row-chip').nth(1).click();
    await expect.poll(() => text.evaluate((element) => element.scrollTop)).toBe(0);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator('.mission-screen__row .hud-row-chip').nth(2).click();
    await expect(text).not.toHaveAttribute('tabindex');
  });
}

/** Блоки экрана и кнопки панели, которые заходят под таб-бар, за край окна или за свою панель. */
function findHiddenBlocks(): string[] {
  const rail = document.querySelector('.space-shell__rail')?.getBoundingClientRect();
  const isTabbar = rail !== undefined && rail.width > rail.height;
  const limit = isTabbar ? rail.top : window.innerHeight;
  const blocks = document.querySelectorAll(
    '.space-shell__content > * > *, .hud-selected-panel__actions > *, .mission-screen__panel-actions > *, .mission-screen__nav > *',
  );
  return [...blocks].flatMap((block) => {
    const { width, height, bottom } = block.getBoundingClientRect();
    const panel = block
      .closest('.hud-selected-panel, .mission-screen__panel')
      ?.getBoundingClientRect();
    const isShown = width > 2 && height > 2;
    const isHidden = bottom > limit + 0.5 || (panel !== undefined && bottom > panel.bottom);
    return isShown && isHidden ? [block.className] : [];
  });
}

test('the synthetic data badge never covers the lab tabs', async ({ page }) => {
  await page.goto('station/lab/L01');
  const tabs = page.getByRole('tab');
  const badge = page.locator('.lab-split__badge');
  await expect(tabs).toHaveCount(3);

  await runInOrder([360, 768, 1024, 1100, 1180, 1280, 1440], async (width) => {
    await page.setViewportSize({ width, height: 800 });
    await expect(badge).toBeInViewport({ ratio: 1 });
    await expect.poll(() => page.evaluate(findCoveredTabs), { message: `${width} px` }).toEqual([]);
  });
});

/** Вкладки песочницы, на которые заходит бейдж «Демо / синтетические данные». */
function findCoveredTabs(): string[] {
  const badge = document.querySelector('.lab-split__badge')?.getBoundingClientRect();
  return [...document.querySelectorAll('.lab-split [role="tab"]')].flatMap((tab) => {
    const { left, right, top, bottom } = tab.getBoundingClientRect();
    const isCovered =
      badge === undefined ||
      (badge.left < right && badge.right > left && badge.top < bottom && badge.bottom > top);
    return isCovered ? [tab.textContent] : [];
  });
}

test('the url state table keeps its words whole on a phone', async ({ page }) => {
  await page.goto('station/lab/L04');
  await expect(page.getByRole('row')).toHaveCount(6);

  await runInOrder([360, 390], async (width) => {
    await page.setViewportSize({ width, height: 800 });
    await expect.poll(() => page.evaluate(findBrokenWords), { message: `${width} px` }).toEqual([]);
  });
});

test('architecture nodes keep clear of each other and of the layer titles', async ({ page }) => {
  await page.goto('architecture');
  await expect(page.locator('.architecture-screen__node')).toHaveCount(8);

  // Границы раскладок: плитки до 1259 px, схема без меток до 1437, дальше схема макета.
  await runInOrder([360, 768, 1024, 1259, 1260, 1280, 1437, 1438, 1920], async (width) => {
    await page.setViewportSize({ width, height: 600 });
    await expect
      .poll(() => page.evaluate(findArchitectureOverlaps), { message: `${width} px` })
      .toEqual([]);
  });
});

test('architecture nodes stay inside the band of their layer', async ({ page }) => {
  await page.goto('architecture');
  await expect(page.locator('.architecture-screen__node')).toHaveCount(8);

  await runInOrder([1260, 1437, 1438, 1440, 1920], async (width) => {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => page.evaluate(findNodesOutsideBands), { message: `${width} px` })
      .toEqual([]);
  });
});

/** Узлы схемы, которые не помещаются по высоте ни в одну полосу слоя. */
function findNodesOutsideBands(): string[] {
  const bands = [...document.querySelectorAll('.architecture-screen__band')].map((band) =>
    band.getBoundingClientRect(),
  );
  return [...document.querySelectorAll('.architecture-screen__node')].flatMap((node) => {
    const { top, bottom } = node.getBoundingClientRect();
    const isInside = bands.some((band) => band.top <= top && band.bottom >= bottom);
    return isInside ? [] : [node.textContent.trim()];
  });
}

/** Ряды с подсказкой справа: чипы видны целиком, подсказка — целиком или никак (10.Q11). */
const rowRoutes = ['./', 'sector/forge', 'sector/helix', 'station'];

test('the row hint gives way to the chips', async ({ page }) => {
  await runInOrder([1024, 1100, 1280], async (width) => {
    await page.setViewportSize({ width, height: 768 });
    await runInOrder(rowRoutes, async (route) => {
      await page.goto(route);
      await expect(page.locator('.hud-row-chip').first()).toBeVisible();
      await expect
        .poll(() => page.evaluate(findCutRowParts), { message: `${route} ${width} px` })
        .toEqual([]);
    });
  });
});

/** Чипы за краем ряда и подсказка, которая видна не целиком. */
function findCutRowParts(): string[] {
  const row = document.querySelector('.hud-row-chip')?.closest('ul');
  const hint = row?.nextElementSibling;
  if (!row || !hint) {
    return ['no row'];
  }
  const text = document.createRange();
  text.selectNodeContents(hint);
  const textBox = text.getBoundingClientRect();
  const hintBox = hint.getBoundingClientRect();
  const isHintCut = textBox.top < hintBox.bottom && textBox.left < hintBox.left - 1;
  return [...(row.scrollWidth > row.clientWidth ? ['chips'] : []), ...(isHintCut ? ['hint'] : [])];
}

test('the terminal log ends above the input on a phone', async ({ page }) => {
  await runInOrder(
    [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
    ],
    async (viewport) => {
      await page.setViewportSize(viewport);
      await page.goto('terminal');
      const log = await page.getByRole('log').boundingBox();
      const form = await page.locator('.terminal-screen__form').boundingBox();
      expect((log?.y ?? 0) + (log?.height ?? 0)).toBeLessThanOrEqual(form?.y ?? 0);
    },
  );
});

/** Пары блоков схемы, которые налезают друг на друга: узлы, видимые заголовки слоёв, примечание. */
function findArchitectureOverlaps(): string[] {
  const selector =
    '.architecture-screen__node, .architecture-screen__band > span, .architecture-screen__layer-title, .architecture-screen__note';
  const blocks = [...document.querySelectorAll(selector)]
    .map((element) => ({ text: element.textContent.trim(), box: element.getBoundingClientRect() }))
    .filter(({ box }) => box.width > 1 && box.height > 1);
  return blocks.flatMap((a, index) =>
    blocks
      .slice(index + 1)
      .filter(
        (b) =>
          a.box.left < b.box.right &&
          a.box.right > b.box.left &&
          a.box.top < b.box.bottom &&
          a.box.bottom > b.box.top,
      )
      .map((b) => `${a.text} × ${b.text}`),
  );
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

/** Экраны со всеми видами чипов, кнопок и полей; 360×740 — самый тесный размер. */
const touchRoutes = [
  './',
  'sector/forge',
  'mission/G-02',
  'station',
  'station/engineering',
  'station/lab/L01',
  'terminal',
  'journal',
  'architecture',
  'ship',
];

for (const route of touchRoutes) {
  test(`touch targets are at least 44 px on a phone at ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(route, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    await expect.poll(() => page.evaluate(findSmallTargets, 'body')).toEqual([]);
  });
}

test('touch targets of the mobile menu sheet are at least 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('./');
  await page.locator('.space-shell__nav-more').getByRole('button').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(() => page.evaluate(findSmallTargets, 'dialog[open]')).toEqual([]);
});
