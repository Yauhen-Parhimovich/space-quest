import type { QualityPreset, RenderMode, SceneNodeKind } from '@modules/renderer';
import type { FramePoint } from '@modules/renderer-three';

/** Объект обзора сектора: узел сцены и карточка под ней. `label` — короткая подпись на сцене. */
export type SectorObject = {
  id: string;
  kind: SceneNodeKind;
  label: string;
  title: string;
  summary: string;
  path: string;
};

/** Тексты карточки станции — из экрана станции, чтобы не дублировать их. */
export type StationTexts = { title: string; lead: string };

/** Как рисовать сцену на этом устройстве. */
export type RenderSettings = { mode: RenderMode; quality: QualityPreset; reducedMotion: boolean };

/** Подмножество `Storage`, которое нужно выбору режима графики; в тестах подменяется. */
export type RenderStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Метка системы на фоне галактики: id сектора и точка его станции в кадре. */
export type GalaxyAnchor = { id: string; point: FramePoint };
