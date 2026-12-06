import { SectorId } from '@modules/content';
import { BodySurface, NodeShape, RenderPreference } from '@modules/renderer';
import { PlanetMap } from '@modules/renderer-three';
import type { SceneBody, ScenePoint } from '@modules/renderer';
import type { FocusFraming, FramePoint, ScreenPoint } from '@modules/renderer-three';

/**
 * Положение систем на карте галактики (нормализованные координаты сцены). Раскладка x/y взята
 * из интерактивного макета; ECHO — на краю карты рядом с последней системой маршрута. Глубина z
 * видна только в 3D (2D её не использует): системы разнесены вперёд и назад от плоскости, ECHO
 * дальше всех.
 */
export const GALAXY_POSITIONS: Readonly<Record<SectorId, ScenePoint>> = {
  [SectorId.FORGE]: { x: 0.27, y: 0.34, z: 0.2 },
  [SectorId.HELIX]: { x: 0.67, y: 0.27, z: -0.25 },
  [SectorId.CHRONOS]: { x: 0.8, y: 0.54, z: 0.1 },
  [SectorId.ASTERION]: { x: 0.23, y: 0.73, z: -0.15 },
  [SectorId.NEXUS]: { x: 0.56, y: 0.8, z: 0.25 },
  [SectorId.RELAY]: { x: 0.89, y: 0.79, z: -0.1 },
  [SectorId.ECHO]: { x: 0.98, y: 0.98, z: -0.5 },
};

/**
 * Планеты секторов в 3D: блик, основной тон и тень — из радиальных градиентов планет макета; у
 * ECHO в макете планеты нет: холодный приглушённый тон «сигнала» подобран отдельно. Поверхность,
 * облака, кольца и зерно узора дают каждой системе свой характер: два каменистых мира, два с
 * материками и облаками, два газовых гиганта, у двух — кольца. В 3D рисунок поверхности — карта
 * реального тела (`map`: Луна, Земля, Юпитер, Меркурий) в цветах палитры; у систем с одной картой
 * разные зерно (поворот к зрителю), палитра и облака. ASTERION рисуется станцией и берёт только
 * цвета.
 */
export const SECTOR_BODIES: Readonly<Record<SectorId, SceneBody>> = {
  [SectorId.FORGE]: {
    light: '#e6c799',
    base: '#9b6537',
    shadow: '#342014',
    surface: BodySurface.BARREN,
    seed: 3,
    map: PlanetMap.MOON,
  },
  [SectorId.HELIX]: {
    light: '#d6d6c1',
    base: '#7a898c',
    shadow: '#2b3539',
    surface: BodySurface.TERRESTRIAL,
    clouds: true,
    seed: 7,
    map: PlanetMap.EARTH,
  },
  [SectorId.CHRONOS]: {
    light: '#f0ddad',
    base: '#7f735e',
    shadow: '#33302a',
    surface: BodySurface.GAS,
    rings: true,
    seed: 11,
    map: PlanetMap.JUPITER,
  },
  [SectorId.ASTERION]: { light: '#e8cca0', base: '#ba8867', shadow: '#3c2730' },
  [SectorId.NEXUS]: {
    light: '#dfd7a1',
    base: '#63796f',
    shadow: '#1a2527',
    surface: BodySurface.TERRESTRIAL,
    clouds: true,
    seed: 13,
    map: PlanetMap.EARTH,
  },
  [SectorId.RELAY]: {
    light: '#f8e1a3',
    base: '#aa9b68',
    shadow: '#493a24',
    surface: BodySurface.GAS,
    seed: 17,
    map: PlanetMap.JUPITER,
  },
  [SectorId.ECHO]: {
    light: '#c9c4d6',
    base: '#5a5670',
    shadow: '#16151d',
    surface: BodySurface.BARREN,
    rings: true,
    seed: 19,
    map: PlanetMap.MERCURY,
  },
};

/**
 * Систему ECHO на карте галактики рисуем источником сигнала, а не планетой: это не место, а
 * сигнал на краю карты (GDD §6). Остальные системы — стандартные шары.
 */
export const SECTOR_SHAPES: Readonly<Partial<Record<SectorId, NodeShape>>> = {
  [SectorId.ECHO]: NodeShape.SIGNAL,
};

/**
 * Миссии на орбите — малые тела по очереди: луна, астероид, луна… Зерно — номер объекта на
 * орбите, поэтому соседние тела одного вида повёрнуты и вылеплены по-разному.
 */
export const MISSION_SHAPES: readonly NodeShape[] = [NodeShape.MOON, NodeShape.ASTEROID];

/** Радиус орбиты (доля сцены), по которой расставляются объекты вокруг тела сектора. */
export const ORBIT_RADIUS = 0.42;

/** Сектор, в котором находится исследовательская станция (IA §3: ASTERION). */
export const STATION_SECTOR_ID: SectorId = SectorId.ASTERION;

/** ID объекта «станция» в сцене сектора; путь к ней — экран станции. */
export const STATION_NODE_ID = 'station';

export const STATION_PATH = '/station';

/**
 * Режим сцен Space по умолчанию: автоматически по устройству — с WebGL 3D (слабое устройство —
 * lite), без него 2D. Ручной выбор посетителя хранится под `RENDER_PREFERENCE_STORAGE_KEY`.
 */
export const DEFAULT_RENDER_PREFERENCE: RenderPreference = RenderPreference.AUTO;

/** Ключ ручного выбора режима графики; не сбрасывается вместе с прогрессом. */
export const RENDER_PREFERENCE_STORAGE_KEY = 'dev-quest:space:render';

/** Параметр адреса карты: система, рядом с которой посетитель вернулся из свободного полёта. */
export const GALAXY_SYSTEM_QUERY = 'system';

/** Центр голо-стола на фоне галактики (доли кадра): отсюда начинается дуга перелёта. */
export const GALAXY_CORE: FramePoint = { u: 0.5, v: 0.52 };

/**
 * Подпись станции на голо-столе: сдвиг левого верхнего угла метки от площадки станции в пикселях
 * (макет 1:41, кадр 1440×900). Подписи стоят там, где не закрывают соседние станции.
 */
export const DEFAULT_LABEL_OFFSET: ScreenPoint = { x: 48, y: -80 };

/** Сдвиги подписей семи станций по макету. */
export const GALAXY_LABEL_OFFSETS: Readonly<Record<SectorId, ScreenPoint>> = {
  [SectorId.FORGE]: { x: -320, y: 27 },
  [SectorId.HELIX]: { x: -106, y: 43 },
  [SectorId.CHRONOS]: { x: 64, y: -82 },
  [SectorId.ASTERION]: { x: 110, y: -50 },
  [SectorId.NEXUS]: { x: 87, y: -83 },
  // RELAY — справа от станции: выше подпись ушла бы под заголовок экрана.
  [SectorId.RELAY]: { x: 72, y: 8 },
  [SectorId.ECHO]: { x: 37, y: 0 },
};

/**
 * Мобильный кадр голо-стола (макет 10:182): стол крупнее, выбранная станция — в верхней трети
 * области, над карточкой системы и рядом систем.
 */
export const GALAXY_PORTRAIT_FRAMING: FocusFraming = { at: { u: 0.5, v: 0.34 }, zoom: 1.8 };

/** Длительность дуги перелёта перед открытием системы, мс. */
export const GALAXY_FLIGHT_MS = 900;
