import type { BackdropSlot } from './assets.enums.ts';
import type {
  BackdropPoint,
  BackdropView,
  FramePoint,
  PixelSize,
  ScreenPoint,
  SpaceBackdrop,
} from './assets.types.ts';

/** Фон реестра по id; `undefined` — такого нет. */
export function findBackdrop(
  registry: readonly SpaceBackdrop[],
  id: string,
): SpaceBackdrop | undefined {
  return registry.find((backdrop) => backdrop.id === id);
}

/** Точки фона одного вида в порядке заполнения. */
export function getSlotPoints(backdrop: SpaceBackdrop, slot: BackdropSlot): BackdropPoint[] {
  return backdrop.points.filter((item) => item.slot === slot);
}

/** Сдвиг по одной оси: фокус — в центр области, но край кадра не уходит внутрь области. */
function getAxisOffset(
  focus: number,
  cropStart: number,
  cropSize: number,
  imageSize: number,
  areaSize: number,
): number {
  const centered = areaSize / 2 - focus * imageSize;
  // `0 -`, а не унарный минус: при `cropStart = 0` иначе выходит `-0`.
  const max = 0 - cropStart * imageSize;
  const min = areaSize - (cropStart + cropSize) * imageSize;
  return Math.min(max, Math.max(min, centered));
}

/**
 * Как положить фон в область экрана: кадр (`crop`) покрывает область целиком без полос
 * (как `object-fit: cover`), лишнее срезается поровну, а с фокусом — так, чтобы фокус был как можно
 * ближе к центру области (фокус-кадр мобильного на выбранной метке). Пустая область — масштаб 0.
 */
export function getBackdropView(
  backdrop: SpaceBackdrop,
  area: PixelSize,
  focus?: FramePoint,
): BackdropView {
  const { size, crop } = backdrop;
  const cropWidth = crop.width * size.width;
  const cropHeight = crop.height * size.height;
  if (area.width <= 0 || area.height <= 0 || cropWidth <= 0 || cropHeight <= 0) {
    return { scale: 0, offsetX: 0, offsetY: 0 };
  }
  const scale = Math.max(area.width / cropWidth, area.height / cropHeight);
  const center = focus ?? { u: crop.x + crop.width / 2, v: crop.y + crop.height / 2 };
  return {
    scale,
    offsetX: getAxisOffset(center.u, crop.x, crop.width, size.width * scale, area.width),
    offsetY: getAxisOffset(center.v, crop.y, crop.height, size.height * scale, area.height),
  };
}

/** Доли кадра → пиксели области фона. */
export function toScreenPoint(
  backdrop: SpaceBackdrop,
  view: BackdropView,
  point: FramePoint,
): ScreenPoint {
  return {
    x: view.offsetX + point.u * backdrop.size.width * view.scale,
    y: view.offsetY + point.v * backdrop.size.height * view.scale,
  };
}

/** Точка внутри области (с отступом от краёв в пикселях): метку вне кадра не показывают. */
export function checkPointInArea(point: ScreenPoint, area: PixelSize, inset = 0): boolean {
  return (
    point.x >= inset &&
    point.y >= inset &&
    point.x <= area.width - inset &&
    point.y <= area.height - inset
  );
}
