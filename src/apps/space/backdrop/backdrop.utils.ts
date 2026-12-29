import { LiveMode } from '@modules/live-backdrop';
import { checkPointInArea, toScreenPoint } from '@modules/space-assets';
import type { BackdropView, FramePoint, PixelSize, SpaceBackdrop } from '@modules/space-assets';

import { ANCHOR_INSET } from './backdrop.constants.ts';
import type { LiveModeInput, PixelStyle, PlacedAnchor } from './backdrop.types.ts';
import type { LabelPlacement } from './labels.types.ts';

/**
 * Режим живого фона: только у фона с живой сценой (маска или `live`). Без маски и под
 * расфокусом — не выше Lite: деталей по планам не видно, холст дешевле.
 */
export function getBackdropLiveMode(input: LiveModeInput): LiveMode {
  const requested = input.requested ?? LiveMode.OFF;
  if (!input.hasMask && !input.isLiveScene) {
    return LiveMode.OFF;
  }
  return requested === LiveMode.FULL && (input.blurred || !input.hasMask)
    ? LiveMode.LITE
    : requested;
}

/** Размер и сдвиг картинки фона в области; без вида — пустой стиль. */
export function buildImageStyle(
  backdrop: SpaceBackdrop | undefined,
  view?: BackdropView,
): PixelStyle {
  if (!backdrop || !view) {
    return {};
  }
  const { scale, offsetX, offsetY } = view;
  return {
    width: `${backdrop.size.width * scale}px`,
    height: `${backdrop.size.height * scale}px`,
    transform: `translate(${offsetX}px, ${offsetY}px)`,
  };
}

/**
 * Метки на фоне по точкам кадра; метка ближе `ANCHOR_INSET` к краю области или вне её не
 * ставится. До замера (масштаб 0) или без фона — пусто.
 */
export function placeAnchors<T extends { point: FramePoint }>(
  backdrop: SpaceBackdrop | undefined,
  view: BackdropView | undefined,
  area: PixelSize,
  anchors: readonly T[],
): Array<PlacedAnchor<T>> {
  if (!backdrop || !view || view.scale === 0) {
    return [];
  }
  return anchors
    .map((anchor) => ({ anchor, position: toScreenPoint(backdrop, view, anchor.point) }))
    .filter((item) => checkPointInArea(item.position, area, ANCHOR_INSET))
    .map(({ anchor, position }) => ({
      anchor,
      style: { left: `${position.x}px`, top: `${position.y}px` },
    }));
}

/** Поправка — переменными: их читает `HudSceneLabel`. */
export function buildLabelStyle(placement?: LabelPlacement): PixelStyle {
  if (!placement) {
    return {};
  }
  return {
    '--label-shift-x': `${placement.x}px`,
    '--label-shift-y': `${placement.y}px`,
    '--label-visibility': placement.hidden ? 'hidden' : 'visible',
  };
}
