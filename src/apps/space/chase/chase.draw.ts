import {
  ASTEROID_COLUMNS,
  ASTEROID_ROWS,
  ROCK_FRONT_DEPTH,
  SCAN_RING_MS,
  SHIP_NOZZLES,
  SHIP_SWAY_PX,
  SHIP_SWAY_SECONDS,
  SKY_HEIGHT_RATIO,
  SKY_TURN_RATIO,
  STATION_SPRITE_MIN,
} from './chase.constants.ts';
import {
  getChaseLayout,
  getShipForward,
  getSkyOffset,
  getStationViews,
  projectItem,
} from './chase.utils.ts';
import type { ChaseFrame, ChaseLayout, FieldItem, StationView } from './chase.types.ts';

/* oxlint-disable no-param-reassign -- Canvas 2D настраивается свойствами контекста (fillStyle,
   lineWidth…): функции отрисовки получают контекст параметром и меняют его по назначению. */

/**
 * Отрисовка кадра полёта на холсте 2D: небо → станции → пыль → дальние астероиды → корабль →
 * ближние астероиды. Камера — лёгкий крен на поворотах и приближение на тяге.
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
  const isCourse = view.id === frame.courseId;
  context.font = `12px ${frame.palette.font}`;
  context.textAlign = 'center';
  context.fillStyle = isCourse ? frame.palette.select : frame.palette.text;
  const label = `${view.name} · ${(view.distance * 10).toFixed(1)}`;
  context.fillText(label, view.x, view.y + Math.max(view.size * 0.42, 18) + 14);
  context.textAlign = 'start';
}

function drawDust(context: CanvasRenderingContext2D, frame: ChaseFrame, layout: ChaseLayout): void {
  const streak = frame.animated ? frame.speed * 140 : 0;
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

function drawRock(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  item: FieldItem,
  layout: ChaseLayout,
): void {
  const size = ((item.size * layout.focal) / item.z) * 0.35;
  if (size < 2) {
    return;
  }
  const sheetSize = getImageSize(sheet);
  const cellWidth = sheetSize.width / ASTEROID_COLUMNS;
  const cellHeight = sheetSize.height / ASTEROID_ROWS;
  const column = item.sprite % ASTEROID_COLUMNS;
  const row = Math.floor(item.sprite / ASTEROID_COLUMNS) % ASTEROID_ROWS;
  const point = projectItem(item, layout);
  context.save();
  context.translate(point.x, point.y);
  context.rotate(item.rotation);
  context.globalAlpha = Math.min(1, (13 - item.z) / 4);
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
  context.restore();
}

function drawRocks(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
  front: boolean,
): void {
  const sheet = frame.images.asteroids;
  if (!sheet) {
    return;
  }
  const items = frame.field.rocks
    .filter((item) => item.z < ROCK_FRONT_DEPTH === front)
    .toSorted((first, second) => second.z - first.z);
  for (const item of items) {
    drawRock(context, sheet, item, layout);
  }
}

/** Шлейф двигателей: длина по тяге, со следом-наградой — вдвое длиннее. */
function drawPlume(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
): void {
  const forward = getShipForward();
  const thrust = frame.animated ? frame.camera.thrust : 0.5;
  const reach = (frame.trail ? 2 : 1) * layout.shipWidth * (0.1 + thrust * 0.4);
  context.globalCompositeOperation = 'lighter';
  context.lineCap = 'round';
  for (const nozzle of SHIP_NOZZLES) {
    const x = layout.shipX + nozzle.u * layout.shipWidth;
    const y = layout.shipY + nozzle.v * layout.shipHeight;
    const endX = x - forward.x * reach;
    const endY = y - forward.y * reach;
    const gradient = context.createLinearGradient(x, y, endX, endY);
    gradient.addColorStop(0, `rgba(150, 220, 255, ${0.35 + 0.5 * Math.min(thrust, 1)})`);
    gradient.addColorStop(1, 'rgba(40, 120, 255, 0)');
    context.strokeStyle = gradient;
    for (const share of [0.06, 0.034, 0.014]) {
      context.lineWidth = layout.shipWidth * share;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(endX, endY);
      context.stroke();
    }
  }
  context.globalCompositeOperation = 'source-over';
}

function drawNozzleGlow(
  context: CanvasRenderingContext2D,
  frame: ChaseFrame,
  layout: ChaseLayout,
): void {
  const thrust = frame.animated ? frame.camera.thrust : 0.5;
  const flicker = frame.animated ? 1 + 0.06 * Math.sin(frame.time / 37) : 1;
  context.globalCompositeOperation = 'lighter';
  for (const nozzle of SHIP_NOZZLES) {
    const x = layout.shipX + nozzle.u * layout.shipWidth;
    const y = layout.shipY + nozzle.v * layout.shipHeight;
    const radius = layout.shipWidth * (0.03 + 0.02 * thrust) * flicker;
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, 'rgba(230, 248, 255, 0.95)');
    gradient.addColorStop(0.35, 'rgba(90, 180, 255, 0.55)');
    gradient.addColorStop(1, 'rgba(40, 120, 255, 0)');
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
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
  const radius = layout.shipWidth * (0.03 + progress * 0.7);
  context.strokeStyle = `rgba(127, 214, 255, ${1 - progress})`;
  context.lineWidth = Math.min(8, 2 / Math.max(progress, 0.05));
  context.beginPath();
  context.ellipse(
    layout.shipX + layout.shipWidth * 0.5,
    layout.shipY + layout.shipHeight * 0.55,
    radius,
    radius * 0.45,
    0.2,
    0,
    Math.PI * 2,
  );
  context.stroke();
}

function drawShip(context: CanvasRenderingContext2D, frame: ChaseFrame, layout: ChaseLayout): void {
  const sway = frame.animated
    ? Math.sin(((frame.time / 1000) * Math.PI * 2) / SHIP_SWAY_SECONDS) * SHIP_SWAY_PX
    : 0;
  context.save();
  context.translate(0, sway);
  drawPlume(context, frame, layout);
  const { ship } = frame.images;
  if (ship) {
    context.drawImage(ship, layout.shipX, layout.shipY, layout.shipWidth, layout.shipHeight);
  }
  drawNozzleGlow(context, frame, layout);
  drawScanRing(context, frame, layout);
  context.restore();
}

/** Кадр целиком; холст уже в масштабе устройства (`setTransform` с dpr). */
export function drawChaseFrame(context: CanvasRenderingContext2D, frame: ChaseFrame): void {
  const layout = getChaseLayout(frame.width, frame.height);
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
