import type { FramePoint, HologramAsset, PixelSize } from '@modules/space-assets';

import type { MissionLayer } from '../mission.enums.ts';
import type { RoomFrame } from '../mission.types.ts';
import type { HologramMount, LabelSide } from './hologram.enums.ts';

/** Узел голограммы под метку слоя: точка на картинке (доли её кадра) и сторона подписи. */
type HologramNode = { at: FramePoint; side: LabelSide };

/**
 * Голограмма кейса (10.S8, прототип `lab-holograms.html`, константа `HOLO`): картинка из реестра
 * и посадка на комнату — точка картинки `anchor` (остриё) встаёт в точку комнаты `base`, высота —
 * доля высоты комнаты. `nodes` — узлы под метки слоёв; слой без узла (челлендж) остаётся на
 * своём пульте. `tone` — цвет конуса проектора (hex). `mount` — на чём держится; без него — проектор.
 */
export type CaseHologram = {
  asset: HologramAsset;
  /** Размер исходной картинки: по нему — пропорции кадра. */
  size: PixelSize;
  anchor: FramePoint;
  base: FramePoint;
  height: number;
  tone: string;
  mount?: HologramMount;
  nodes: Readonly<Partial<Record<MissionLayer, HologramNode>>>;
};

/** Реестр голограмм: id кейса → голограмма; у кейса без неё — нарисованное ядро фона. */
export type CaseHologramRegistry = Readonly<Partial<Record<string, CaseHologram>>>;

/** Голограмма, посаженная на комнату: кадр — в долях кадра комнаты (`getHologramFrame`). */
export type PlacedHologram = { hologram: CaseHologram; frame: RoomFrame };

/** Прямоугольник в пикселях области фона. */
export type PixelBox = { left: number; top: number; width: number; height: number };

/**
 * Раскладка голограммы в пикселях: картинка, конус проектора над точкой посадки и свечение у неё;
 * у рамки конуса нет (`undefined`), свечение — вокруг центра картинки.
 */
export type HologramLayout = { body: PixelBox; cone?: PixelBox | undefined; pool: PixelBox };
