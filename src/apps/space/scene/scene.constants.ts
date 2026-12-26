import { SectorId } from '@modules/content';
import { NodeShape, RenderPreference } from '@modules/renderer';
import { StationBackdrop } from '@modules/space-assets';
import type { ScenePoint } from '@modules/renderer';
import type { FocusFraming, FramePoint, ScreenPoint } from '@modules/space-assets';

/**
 * Положение систем на карте галактики (нормализованные координаты сцены). Раскладка x/y —
 * станции на картинке фона карты (`GalaxyBackdrop.SYSTEM`, без дорисованных краёв), чтобы радар
 * свободного полёта совпадал с картой; ECHO — у края, за внешней орбитой. Глубина z
 * видна только в 3D (2D её не использует): системы разнесены вперёд и назад от плоскости, ECHO
 * дальше всех.
 */
export const GALAXY_POSITIONS: Readonly<Record<SectorId, ScenePoint>> = {
  [SectorId.FORGE]: { x: 0.3, y: 0.245, z: 0.2 },
  [SectorId.HELIX]: { x: 0.68, y: 0.2, z: -0.25 },
  [SectorId.CHRONOS]: { x: 0.885, y: 0.385, z: 0.1 },
  [SectorId.ASTERION]: { x: 0.135, y: 0.52, z: -0.15 },
  [SectorId.NEXUS]: { x: 0.31, y: 0.77, z: 0.25 },
  [SectorId.RELAY]: { x: 0.74, y: 0.65, z: -0.1 },
  [SectorId.ECHO]: { x: 0.93, y: 0.83, z: -0.5 },
};

/**
 * Систему ECHO на карте галактики рисуем источником сигнала, а не планетой: это не место, а
 * сигнал на краю карты (GDD §6). Остальные системы — стандартные шары.
 */
export const SECTOR_SHAPES: Readonly<Partial<Record<SectorId, NodeShape>>> = {
  [SectorId.ECHO]: NodeShape.SIGNAL,
};

/** Сектор, в котором находится исследовательская станция (IA §3: ASTERION). */
export const STATION_SECTOR_ID: SectorId = SectorId.ASTERION;

/** Экран станции: на него ведёт и сектор ASTERION (один экран для Asterion, 9.D2.5). */
export const STATION_PATH = '/station';

/**
 * Режим сцен Space по умолчанию: автоматически по устройству — с WebGL 3D (слабое устройство —
 * lite), без него 2D. Ручной выбор посетителя хранится под `RENDER_PREFERENCE_STORAGE_KEY`.
 */
export const DEFAULT_RENDER_PREFERENCE: RenderPreference = RenderPreference.AUTO;

/** Ключ ручного выбора режима графики; не сбрасывается вместе с прогрессом. */
export const RENDER_PREFERENCE_STORAGE_KEY = 'dev-quest:space:render';

/** Ключ настройки «Киношные перелёты» (10.S9c): рядом с режимом графики, не сбрасывается с прогрессом. */
export const CINEMATIC_PREFERENCE_STORAGE_KEY = 'dev-quest:space:cinematic';

/** Параметр адреса карты: система, рядом с которой посетитель вернулся из свободного полёта. */
export const GALAXY_SYSTEM_QUERY = 'system';

/** Ядро звёздной системы на фоне карты (доли кадра): отсюда начинается киношный перелёт. */
export const GALAXY_CORE: FramePoint = { u: 0.403, v: 0.436 };

/**
 * Подпись станции на карте: сдвиг левого верхнего угла метки от станции в пикселях (кадр
 * 1440×900). Подписи стоят в пустом космосе — не на планетах и не на соседних станциях.
 */
export const DEFAULT_LABEL_OFFSET: ScreenPoint = { x: 48, y: -80 };

/** Сдвиги подписей семи станций по макету. */
export const GALAXY_LABEL_OFFSETS: Readonly<Record<SectorId, ScreenPoint>> = {
  [SectorId.FORGE]: { x: 60, y: 30 },
  [SectorId.HELIX]: { x: -106, y: 43 },
  [SectorId.CHRONOS]: { x: 64, y: -82 },
  [SectorId.ASTERION]: { x: 110, y: -50 },
  // NEXUS — слева у станции, но правее рельса: кадр по центру сдвинут влево (D-098).
  [SectorId.NEXUS]: { x: -190, y: 40 },
  // RELAY — под станцией слева: справа подпись уходит под карточку системы.
  [SectorId.RELAY]: { x: -150, y: 60 },
  // ECHO — слева от станции: справа подпись уходит под карточку системы.
  [SectorId.ECHO]: { x: -110, y: -20 },
};

/**
 * Десктопный кадр карты — по центру картинки, а не на выбранной станции: иначе на 16:10 кадр
 * прижат влево и ECHO у правого края уходит под карточку системы.
 */
export const GALAXY_LANDSCAPE_FOCUS: FramePoint = { u: 0.5, v: 0.5 };

/**
 * Мобильный кадр карты (макет 10:182): система крупнее, выбранная станция — в верхней трети
 * области, над карточкой системы и рядом систем.
 */
export const GALAXY_PORTRAIT_FRAMING: FocusFraming = { at: { u: 0.5, v: 0.34 }, zoom: 1.8 };

/** Нарисованный фон обзора сектора — его станция (9.D2.2). */
export const SECTOR_BACKDROPS: Readonly<Record<SectorId, StationBackdrop>> = {
  [SectorId.FORGE]: StationBackdrop.FORGE,
  [SectorId.HELIX]: StationBackdrop.HELIX,
  [SectorId.CHRONOS]: StationBackdrop.CHRONOS,
  [SectorId.ASTERION]: StationBackdrop.ASTERION,
  [SectorId.NEXUS]: StationBackdrop.NEXUS,
  [SectorId.RELAY]: StationBackdrop.RELAY,
  [SectorId.ECHO]: StationBackdrop.ECHO,
};

/**
 * Мобильный кадр станции (макеты 9.D2.2, 390): станция крупнее, выбранная метка левее центра —
 * её подпись справа помещается в экран — и выше нижней карточки.
 */
export const STATION_PORTRAIT_FRAMING: FocusFraming = { at: { u: 0.3, v: 0.42 }, zoom: 1.5 };
