import type { QualityPreset, RenderMode } from '@modules/renderer';
import type { BackdropSlot, FramePoint } from '@modules/renderer-three';

/** Как рисовать сцену на этом устройстве. */
export type RenderSettings = { mode: RenderMode; quality: QualityPreset; reducedMotion: boolean };

/** Подмножество `Storage`, которое нужно выбору режима графики; в тестах подменяется. */
export type RenderStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Метка на нарисованном фоне: id содержимого (система, миссия, раздел) и точка кадра. */
export type SceneAnchor = { id: string; point: FramePoint };

/** Метка обзора сектора: миссия кейса, раздел Professional, канал, фрагмент или отсек. */
export type SectorMark = {
  id: string;
  /** Миссия, раздел Professional, канал RELAY, фрагмент ECHO, отсек Asterion или слой миссии. */
  slot:
    | typeof BackdropSlot.MISSION
    | typeof BackdropSlot.SECTION
    | typeof BackdropSlot.CHANNEL
    | typeof BackdropSlot.FRAGMENT
    | typeof BackdropSlot.BAY
    | typeof BackdropSlot.LAYER;
  /** Точка на станции; без свободной точки метка есть только в ряду. */
  point?: FramePoint;
};

/** Огонь награды на станции Asterion: точка кадра и CSS-цвет; маяк светит ярче и крупнее. */
export type StationLightSpot = { id: string; point: FramePoint; color: string; beacon: boolean };
