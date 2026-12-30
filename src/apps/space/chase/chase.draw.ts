import {
  ASTEROID_COLUMNS,
  ASTEROID_ROWS,
  ROCK_FRONT_DEPTH,
  SCAN_RING_MS,
  SHIP_NOZZLES,
  SHIP_PIVOT,
  SHIP_SWAY_PX,
  SHIP_SWAY_SECONDS,
  SKY_HEIGHT_RATIO,
  SKY_TURN_RATIO,
  STATION_SPRITE_MIN,
} from './chase.constants.ts';
import {
  getChaseLayout,
  getDustStreak,
  getShipLean,
  getSkyOffset,
  getStationViews,
  projectItem,
  widenLayout,
} from './chase.utils.ts';
import type {
  ChaseFrame,
  ChaseLayout,
  FieldItem,
  NozzlePoint,
  StationView,
} from './chase.types.ts';

/* oxlint-disable no-param-reassign -- Canvas 2D настраивается свойствами контекста (fillStyle,
   lineWidth…): функции отрисовки получают контекст параметром и меняют его по назначению. */

/**
 * Отрисовка кадра полёта на холсте 2D: небо → станции → пыль → дальние астероиды → корабль →
 * ближние астероиды. Камера сзади-сбоку (10.D10): лёгкий крен кадра на поворотах и приближение
 * на тяге, сам корабль кренится сильнее.
 */

/** Размер картинки (у `CanvasImageSource` нет общего поля размеров). */
function getImageSize(image: CanvasImageSource): { width: number; height: number } {
  if (image instanceof HTMLImageElement) {
    return { width: image.naturalWidth, height: image.naturalHeight };
  }
  if (image instanceof HTMLCanvasElement || image instanceof ImageBitmap) {
    return { width: image.width, height: image.height };
  }
  return { width: 0, height: 0 };
}

function drawSky(context: CanvasRenderingContext2D, frame: ChaseFrame): void {
  const { sky } = frame.images;
  const size = sky ? getImageSize(sky) : undefined;
  if (!sky || !size || size.height === 0) {
    const gradient = context.createLinearGradient(0, 0, 0, frame.height);
    gradient.addColorStop(0, '#040a1c');
    gradient.addColorStop(0.5, '#0b1838');
    gradient.addColorStop(1, '#040a1c');
    context.fillStyle = gradient;
    context.fillRect(-frame.width, -frame.height, frame.width * 3, frame.height * 3);
    return;
  }
  const drawHeight = frame.height * SKY_HEIGHT_RATIO;
  const drawWidth = (size.width / size.height) * drawHeight;
  const offset = getSkyOffset(frame.ship.heading, drawHeight * SKY_TURN_RATIO) % drawWidth;
  const top = (frame.height - drawHeight) / 2 - frame.camera.bank * 3;
  for (let x = -offset - frame.width * 0.1; x < frame.width * 1.2; x += drawWidth) {
    context.drawImage(sky, x, top, drawWidth, drawHeight);
  }
}

function drawCourseReticle(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  view: StationView,
): void {
  if (view.id !== frame.courseId) {
    return;
  }
  const radius = Math.min(Math.max(view.size * 0.55, 18), frame.height * 0.16);
  context.save();
  context.strokeStyle = frame.palette.select;
  context.globalAlpha = 0.75;
  context.lineWidth = 1;
  context.setLineDash([4, 6]);
  context.beginPath();
  context.arc(view.x, view.y, radius, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * Math.PI) / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    context.beginPath();
    context.moveTo(view.x + cos * (radius + 3), view.y + sin * (radius + 3));
    context.lineTo(view.x + cos * (radius + 9), view.y + sin * (radius + 9));
    context.stroke();
  }
  context.restore();
}

function drawStation(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  view: StationView,
): void {
  const image = frame.images.station(view.id);
  if (image && view.size > STATION_SPRITE_MIN) {
    context.globalAlpha = Math.min(1, (view.size - STATION_SPRITE_MIN) / 60);
    context.drawImage(image, view.x - view.size / 2, view.y - view.size / 2, view.size, view.size);
    context.globalAlpha = 1;
  }
  if (view.size < 120) {
    const glow = Math.max(3, Math.min(view.size * 0.25, 14)) * 3;
    const gradient = context.createRadialGradient(view.x, view.y, 0, view.x, view.y, glow);
    gradient.addColorStop(0, 'rgba(220, 240, 255, 0.9)');
    gradient.addColorStop(0.3, 'rgba(127, 214, 255, 0.45)');
    gradient.addColorStop(1, 'rgba(127, 214, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(view.x - glow, view.y - glow, glow * 2, glow * 2);
  }
  drawCourseReticle(context, frame, view);
  const isCourse = view.id === frame.courseId;
  context.font = `12px ${frame.palette.font}`;
  context.textAlign = 'center';
  context.fillStyle = isCourse ? frame.palette.select : frame.palette.text;
  const label = `${view.name} · ${(view.distance * 10).toFixed(1)}`;
  context.fillText(label, view.x, view.y + Math.max(view.size * 0.42, 18) + 14);
  context.textAlign = 'start';
}

function drawDust(context: CanvasRenderingContext2D, frame: ChaseFrame, layout: ChaseLayout): void {
  const streak = getDustStreak(frame.speed, frame.stretch, frame.animated);
  for (const item of frame.field.dust) {
    const point = projectItem(item, layout);
    const near = Math.min(1, 1.6 / item.z);
    const dx = point.x - layout.vanish.x;
    const dy = point.y - layout.vanish.y;
    const length = Math.max(Math.hypot(dx, dy), 1);
    const tail = streak / item.z + 1;
    context.strokeStyle = `rgba(190, 225, 255, ${0.12 + 0.6 * near})`;
    context.lineWidth = 0.5 + 1.5 * near;
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineTo(point.x - (dx / length) * tail, point.y - (dy / length) * tail);
    context.stroke();
  }
}

function drawProceduralRock(
  context: CanvasRenderingContext2D,
  item: FieldItem,
  size: number,
): void {
  const gradient = context.createRadialGradient(
    -size * 0.2,
    -size * 0.25,
    size * 0.04,
    0,
    0,
    size * 0.65,
  );
  gradient.addColorStop(0, 'rgba(108, 151, 188, 0.95)');
  gradient.addColorStop(0.45, 'rgba(40, 55, 82, 0.95)');
  gradient.addColorStop(1, 'rgba(9, 13, 28, 0.98)');
  context.fillStyle = gradient;
  context.strokeStyle = 'rgba(127, 214, 255, 0.35)';
  context.lineWidth = Math.max(0.5, size * 0.015);
  context.beginPath();
  const vertices = 11;
  for (let index = 0; index < vertices; index += 1) {
    const angle = (index / vertices) * Math.PI * 2;
    const roughness = 0.8 + 0.17 * Math.sin((index + 1) * (item.sprite + 3) * 2.17);
    const x = Math.cos(angle) * size * 0.5 * roughness;
    const y = Math.sin(angle) * size * 0.43 * roughness;
    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }
  context.closePath();
  context.fill();
  context.stroke();
}

function drawRock(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource | undefined,
  item: FieldItem,
  layout: ChaseLayout,
): void {
  const size = ((item.size * layout.focal) / item.z) * 0.35;
  if (size < 2) {
    return;
  }
  const point = projectItem(item, layout);
  context.save();
  context.translate(point.x, point.y);
  context.rotate(item.rotation);
  context.globalAlpha = Math.min(1, (13 - item.z) / 4);
  if (sheet) {
    const sheetSize = getImageSize(sheet);
    const cellWidth = sheetSize.width / ASTEROID_COLUMNS;
    const cellHeight = sheetSize.height / ASTEROID_ROWS;
    const column = item.sprite % ASTEROID_COLUMNS;
    const row = Math.floor(item.sprite / ASTEROID_COLUMNS) % ASTEROID_ROWS;
    context.drawImage(
      sheet,
      column * cellWidth,
      row * cellHeight,
      cellWidth,
      cellHeight,
      -size / 2,
      -size / 2,
      size,
      size,
    );
  } else {
    drawProceduralRock(context, item, size);
  }
  context.restore();
}

function drawRocks(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
  front: boolean,
): void {
  const sheet = frame.images.asteroids;
  const items = frame.field.rocks
    .filter((item) => item.z < ROCK_FRONT_DEPTH === front)
    .toSorted((first, second) => second.z - first.z);
  for (const item of items) {
    drawRock(context, sheet, item, layout);
  }
}

/** Центр и радиус сопла на экране, px. */
function getNozzleCircle(
  layout: ChaseLayout,
  nozzle: NozzlePoint,
): { x: number; y: number; radius: number } {
  return {
    x: layout.shipX + nozzle.u * layout.shipWidth,
    y: layout.shipY + nozzle.v * layout.shipHeight,
    radius: nozzle.radius * layout.shipWidth,
  };
}

/**
 * Выхлоп к зрителю (сопла смотрят на камеру): расходящийся ореол и частицы, летящие прочь от
 * точки схода и растущие по мере приближения. С наградой «След двигателя» — шире и дальше.
 */
function drawPlume(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
): void {
  const thrust = frame.animated ? frame.camera.thrust : 0.5;
  const reach = frame.trail ? 2 : 1;
  context.globalCompositeOperation = 'lighter';
  for (const [nozzleIndex, nozzle] of SHIP_NOZZLES.entries()) {
    const { x, y, radius } = getNozzleCircle(layout, nozzle);
    const halo = radius * (1.15 + thrust * 1.3 * reach);
    const gradient = context.createRadialGradient(x, y, radius * 0.3, x, y, halo);
    gradient.addColorStop(0, 'rgba(150, 225, 255, 0)');
    gradient.addColorStop(0.55, `rgba(120, 205, 255, ${0.12 + 0.28 * Math.min(thrust, 1)})`);
    gradient.addColorStop(1, 'rgba(40, 120, 255, 0)');
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, halo, 0, Math.PI * 2);
    context.fill();
    if (!frame.animated || thrust <= 0.05) {
      continue;
    }
    const dx = x - layout.vanish.x;
    const dy = y - layout.vanish.y;
    const length = Math.max(Math.hypot(dx, dy), 1);
    const particleCount = 16;
    for (let index = 0; index < particleCount; index += 1) {
      const phase = (frame.time / 520 + index / particleCount + nozzleIndex * 0.37) % 1;
      const spread = Math.sin(index * 5.3 + nozzleIndex) * radius * 0.55 * phase;
      const distance = radius * (0.2 + phase * (1.2 + thrust * 2.2) * reach);
      const particleX = x + (dx / length) * distance - (dy / length) * spread;
      const particleY = y + (dy / length) * distance + (dx / length) * spread;
      context.fillStyle = `rgba(170, 230, 255, ${(1 - phase) * 0.35 * Math.min(thrust, 1)})`;
      context.beginPath();
      context.arc(particleX, particleY, radius * (0.04 + phase * 0.12), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.globalCompositeOperation = 'source-over';
}

/** Сопло к зрителю: светящееся кольцо у кромки и горячее ядро — ярче на тяге. */
function drawNozzleGlow(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
): void {
  const thrust = Math.min(frame.animated ? frame.camera.thrust : 0.5, 1);
  const flicker = frame.animated
    ? 1 + 0.08 * Math.sin(frame.time / 31) + 0.04 * Math.sin(frame.time / 13)
    : 1;
  context.globalCompositeOperation = 'lighter';
  for (const nozzle of SHIP_NOZZLES) {
    const { x, y, radius } = getNozzleCircle(layout, nozzle);
    const ring = context.createRadialGradient(x, y, radius * 0.55, x, y, radius * 0.95);
    ring.addColorStop(0, 'rgba(60, 150, 255, 0)');
    ring.addColorStop(0.7, `rgba(90, 200, 255, ${0.25 + 0.4 * thrust})`);
    ring.addColorStop(1, 'rgba(60, 150, 255, 0)');
    context.fillStyle = ring;
    context.beginPath();
    context.arc(x, y, radius * 0.95, 0, Math.PI * 2);
    context.fill();
    const core = radius * (0.18 + 0.22 * thrust) * flicker;
    const gradient = context.createRadialGradient(x, y, 0, x, y, core * 2.2);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${0.7 + 0.3 * thrust})`);
    gradient.addColorStop(0.3, `rgba(170, 235, 255, ${0.55 + 0.35 * thrust})`);
    gradient.addColorStop(1, 'rgba(60, 150, 255, 0)');
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, core * 2.2, 0, Math.PI * 2);
    context.fill();
  }
  context.globalCompositeOperation = 'source-over';
}

/** Кольцо скана — расходится от корпуса и гаснет. */
function drawScanRing(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
): void {
  if (frame.scanAt === undefined || !frame.animated) {
    return;
  }
  const progress = (frame.time - frame.scanAt) / SCAN_RING_MS;
  if (progress < 0 || progress >= 1) {
    return;
  }
  const radius = layout.shipWidth * (0.05 + progress * 0.8);
  context.strokeStyle = `rgba(127, 214, 255, ${1 - progress})`;
  context.lineWidth = Math.min(8, 2 / Math.max(progress, 0.05));
  context.beginPath();
  context.ellipse(
    layout.shipX + SHIP_PIVOT.u * layout.shipWidth,
    layout.shipY + SHIP_PIVOT.v * layout.shipHeight,
    radius,
    radius * 0.45,
    -0.25,
    0,
    Math.PI * 2,
  );
  context.stroke();
}

/** Контур корпуса со спины для запасного корабля, доли картинки: от левой гондолы по часовой. */
const fallbackOutline = [
  [0.01, 0.62],
  [0.06, 0.42],
  [0.22, 0.3],
  [0.42, 0.18],
  [0.6, 0.08],
  [0.82, 0.03],
  [0.97, 0.12],
  [0.99, 0.32],
  [0.9, 0.55],
  [0.78, 0.92],
  [0.62, 0.99],
  [0.5, 0.92],
  [0.34, 0.78],
  [0.18, 0.84],
  [0.04, 0.8],
] as const;

/** Запасной корабль, пока картинка не пришла или не загрузилась: силуэт со спины и два сопла. */
function drawFallbackShip(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
): void {
  const { shipX, shipY, shipWidth, shipHeight } = layout;
  const hull = context.createLinearGradient(shipX, shipY, shipX + shipWidth, shipY + shipHeight);
  hull.addColorStop(0, '#26354c');
  hull.addColorStop(0.55, '#101b2d');
  hull.addColorStop(1, '#33445d');
  context.save();
  context.fillStyle = hull;
  context.strokeStyle = frame.palette.accent;
  context.lineWidth = 1.2;
  context.beginPath();
  for (const [index, [u, v]] of fallbackOutline.entries()) {
    const x = shipX + u * shipWidth;
    const y = shipY + v * shipHeight;
    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }
  context.closePath();
  context.fill();
  context.globalAlpha = 0.35;
  context.stroke();
  context.globalAlpha = 0.7;
  context.strokeStyle = frame.palette.select;
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(shipX + shipWidth * 0.8, shipY + shipHeight * 0.36);
  context.lineTo(shipX + shipWidth * 0.95, shipY + shipHeight * 0.16);
  context.stroke();
  context.globalAlpha = 1;
  for (const nozzle of SHIP_NOZZLES) {
    const { x, y, radius } = getNozzleCircle(layout, nozzle);
    context.fillStyle = '#060b16';
    context.strokeStyle = frame.palette.accent;
    context.lineWidth = Math.max(1.5, radius * 0.12);
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.restore();
}

/**
 * Корабль: покачивание, на повороте — крен вокруг центра масс и снос вбок; выхлоп под корпусом,
 * свечение сопел поверх.
 */
function drawShip(context: CanvasRenderingContext2D, frame: ChaseFrame, layout: ChaseLayout): void {
  const sway = frame.animated
    ? Math.sin(((frame.time / 1000) * Math.PI * 2) / SHIP_SWAY_SECONDS) * SHIP_SWAY_PX
    : 0;
  const { roll, slide } = getShipLean(frame.camera.turn, frame.width);
  const pivotX = layout.shipX + SHIP_PIVOT.u * layout.shipWidth;
  const pivotY = layout.shipY + SHIP_PIVOT.v * layout.shipHeight;
  context.save();
  context.translate(pivotX + slide, pivotY + sway);
  context.rotate((roll * Math.PI) / 180);
  context.translate(-pivotX, -pivotY);
  drawPlume(context, frame, layout);
  const { ship } = frame.images;
  if (ship) {
    context.drawImage(ship, layout.shipX, layout.shipY, layout.shipWidth, layout.shipHeight);
  } else {
    drawFallbackShip(context, frame, layout);
  }
  drawNozzleGlow(context, frame, layout);
  drawScanRing(context, frame, layout);
  context.restore();
}

/** Кадр целиком; холст уже в масштабе устройства (`setTransform` с dpr). */
export function drawChaseFrame(context: CanvasRenderingContext2D, frame: ChaseFrame): void {
  const layout = widenLayout(getChaseLayout(frame.width, frame.height), frame.fieldOfView);
  const { bank, zoom } = frame.camera;
  context.clearRect(0, 0, frame.width, frame.height);
  context.save();
  context.translate(frame.width / 2, frame.height / 2);
  context.rotate((bank * Math.PI) / 180);
  context.scale(zoom * 1.04, zoom * 1.04);
  context.translate(-frame.width / 2 - bank * 4, -frame.height / 2);
  drawSky(context, frame);
  for (const view of getStationViews(frame.ship, frame.systems, layout, frame.height)) {
    drawStation(context, frame, view);
  }
  drawDust(context, frame, layout);
  drawRocks(context, frame, layout, false);
  drawShip(context, frame, layout);
  drawRocks(context, frame, layout, true);
  context.restore();
}
