import type { PixelSize, ScreenPoint } from '@modules/space-assets';

import { DOT_HALF_SIZE, LABEL_GAP, LABEL_MAX_DETACH } from './labels.constants.ts';
import type {
  LabelBox,
  LabelPlacement,
  LabelPlacements,
  LabelsInput,
  SceneLabel,
} from './labels.types.ts';

const inPlace: LabelPlacement = { x: 0, y: 0, hidden: false };
const hiddenPlacement: LabelPlacement = { x: 0, y: 0, hidden: true };

function checkOverlap(a: LabelBox, b: LabelBox): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function checkInside(box: LabelBox, bounds: LabelBox): boolean {
  return (
    box.left >= bounds.left &&
    box.right <= bounds.right &&
    box.top >= bounds.top &&
    box.bottom <= bounds.bottom
  );
}

function checkPointInside(point: ScreenPoint, box: LabelBox): boolean {
  return point.x > box.left && point.x < box.right && point.y > box.top && point.y < box.bottom;
}

function growBox(box: LabelBox, by: number): LabelBox {
  return {
    left: box.left - by,
    top: box.top - by,
    right: box.right + by,
    bottom: box.bottom + by,
  };
}

function shiftBox(box: LabelBox, { x, y }: ScreenPoint): LabelBox {
  return { left: box.left + x, top: box.top + y, right: box.right + x, bottom: box.bottom + y };
}

function toAreaBox({ width, height }: PixelSize): LabelBox {
  return { left: 0, top: 0, right: width, bottom: height };
}

function toDotBox({ x, y }: ScreenPoint): LabelBox {
  return growBox({ left: x, top: y, right: x, bottom: y }, DOT_HALF_SIZE);
}

/** Расстояние от точки до ближайшего края подписи; точка под подписью — 0. */
function getDistance({ x, y }: ScreenPoint, box: LabelBox): number {
  return Math.hypot(
    Math.max(box.left - x, 0, x - box.right),
    Math.max(box.top - y, 0, y - box.bottom),
  );
}

/**
 * Кратчайший сдвиг на свободное место. Ближайшее место всегда касается края препятствия или
 * области, поэтому достаточно перебрать эти края по каждой оси.
 */
function findShift(
  { box, point }: SceneLabel,
  obstacles: readonly LabelBox[],
  bounds: LabelBox,
): ScreenPoint | undefined {
  const xs = [0, bounds.left - box.left, bounds.right - box.right];
  const ys = [0, bounds.top - box.top, bounds.bottom - box.bottom];
  for (const obstacle of obstacles) {
    xs.push(obstacle.left - box.right, obstacle.right - box.left);
    ys.push(obstacle.top - box.bottom, obstacle.bottom - box.top);
  }
  const maxDistance = getDistance(point, box) + LABEL_MAX_DETACH;
  return xs
    .flatMap((x) => ys.map((y) => ({ x, y })))
    .toSorted((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
    .find((shift) => {
      const moved = shiftBox(box, shift);
      return (
        checkInside(moved, bounds) &&
        getDistance(point, moved) <= maxDistance &&
        !obstacles.some((obstacle) => checkOverlap(moved, obstacle))
      );
    });
}

/**
 * Места подписей в свободной от HUD области. Подпись, которой ничто не мешает, остаётся на месте;
 * остальные сдвигаются на кратчайшее расстояние, не закрывая HUD, точки и другие подписи. Мешает
 * HUD, а точка сама под ним или места рядом нет — подпись скрыта: объект остаётся в ряду внизу.
 */
export function placeLabels({ labels, blocks, area }: LabelsInput): LabelPlacements {
  const areaBox = toAreaBox(area);
  const placements = new Map<string, LabelPlacement>();
  const taken: LabelBox[] = [];
  const blocked: SceneLabel[] = [];

  for (const label of labels) {
    if (
      checkInside(label.box, areaBox) &&
      !blocks.some((block) => checkOverlap(label.box, block))
    ) {
      placements.set(label.id, inPlace);
      if (!label.isGhost) {
        taken.push(label.box);
      }
    } else if (blocks.some((block) => checkPointInside(label.point, block))) {
      placements.set(label.id, label.isFocused ? inPlace : hiddenPlacement);
    } else {
      blocked.push(label);
    }
  }

  const fixed = [
    ...blocks.map((block) => growBox(block, LABEL_GAP)),
    ...labels.map((label) => toDotBox(label.point)),
  ];
  const bounds = growBox(areaBox, -LABEL_GAP);
  for (const label of blocked) {
    const neighbours = label.isGhost ? [] : taken.map((box) => growBox(box, LABEL_GAP));
    const shift = findShift(label, [...fixed, ...neighbours], bounds);
    if (!shift) {
      placements.set(label.id, label.isFocused ? inPlace : hiddenPlacement);
      continue;
    }
    placements.set(label.id, { ...shift, hidden: false });
    if (!label.isGhost) {
      taken.push(shiftBox(label.box, shift));
    }
  }
  return placements;
}

/** Те же места, что и были: пересчёт не должен перерисовывать метки. */
export function checkSamePlacements(a: LabelPlacements, b: LabelPlacements): boolean {
  return (
    a.size === b.size &&
    [...a].every(([id, { x, y, hidden }]) => {
      const other = b.get(id);
      return other?.x === x && other.y === y && other.hidden === hidden;
    })
  );
}
