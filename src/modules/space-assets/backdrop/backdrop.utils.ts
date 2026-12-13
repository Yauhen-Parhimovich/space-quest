import type {
  BackdropPoint,
  BackdropSlot,
  BackdropView,
  FocusFraming,
  FramePoint,
  PixelSize,
  ScreenPoint,
  SpaceBackdrop,
} from '../registry';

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

/**
 * Сдвиг по одной оси: фокус — в своё место области (`target`, доля; обычно центр), но край кадра
 * не уходит внутрь области.
 */
function getAxisOffset(
  focus: number,
  cropStart: number,
  cropSize: number,
  imageSize: number,
  areaSize: number,
  target: number,
): number {
  const centered = areaSize * target - focus * imageSize;
  // `0 -`, а не унарный минус: при `cropStart = 0` иначе выходит `-0`.
  const max = 0 - cropStart * imageSize;
  const min = areaSize - (cropStart + cropSize) * imageSize;
  return Math.min(max, Math.max(min, centered));
}

/**
 * Как положить фон в область экрана: кадр (`crop`) покрывает область целиком без полос
 * (как `object-fit: cover`), лишнее срезается поровну, а с фокусом — так, чтобы фокус был как можно
 * ближе к центру области (фокус-кадр мобильного на выбранной метке); `framing` задаёт другое место
 * фокуса в области и увеличение. Пустая область — масштаб 0.
 */
export function getBackdropView(
  backdrop: SpaceBackdrop,
  area: PixelSize,
  focus?: FramePoint,
  framing?: FocusFraming,
): BackdropView {
  const { size, crop } = backdrop;
  const cropWidth = crop.width * size.width;
  const cropHeight = crop.height * size.height;
  if (area.width <= 0 || area.height <= 0 || cropWidth <= 0 || cropHeight <= 0) {
    return { scale: 0, offsetX: 0, offsetY: 0 };
  }
  const zoom = Math.max(1, framing?.zoom ?? 1);
  const target = framing?.at ?? { u: 0.5, v: 0.5 };
  const scale = Math.max(area.width / cropWidth, area.height / cropHeight) * zoom;
  const center = focus ?? { u: crop.x + crop.width / 2, v: crop.y + crop.height / 2 };
  return {
    scale,
    offsetX: getAxisOffset(center.u, crop.x, crop.width, size.width * scale, area.width, target.u),
    offsetY: getAxisOffset(
      center.v,
      crop.y,
      crop.height,
      size.height * scale,
      area.height,
      target.v,
    ),
  };
}

/**
 * Кадр, увеличенный в `factor` раз вокруг центра области: запас по краям для параллакса живого
 * фона (9.R16) — при сдвиге планов за край картинки не заглянуть.
 */
export function zoomView(view: BackdropView, area: PixelSize, factor: number): BackdropView {
  const centerX = area.width / 2;
  const centerY = area.height / 2;
  return {
    scale: view.scale * factor,
    offsetX: centerX - (centerX - view.offsetX) * factor,
    offsetY: centerY - (centerY - view.offsetY) * factor,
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
