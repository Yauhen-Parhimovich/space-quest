import {
  BackdropSlot,
  GalaxyBackdrop,
  RoomBackdrop,
  StationBackdrop,
  VistaBackdrop,
} from './assets.enums.ts';
import type { BackdropPoint, FrameRect, PixelSize, SpaceBackdrop } from './assets.types.ts';

/** Кадр без обрезки — вся картинка (`FILL` в макетах). */
export const FULL_FRAME: FrameRect = { x: 0, y: 0, width: 1, height: 1 };

/** Размер исходников станций, кроме ECHO. */
const STATION_SIZE: PixelSize = { width: 1672, height: 941 };

/** Точка карты: доли кадра и вид содержимого. */
function point(u: number, v: number, slot: BackdropSlot): BackdropPoint {
  return { u, v, slot };
}

/**
 * Карта точек станций (решение автора 06.12.2026, фреймы 3D 1440 в Figma). Занятые точки идут
 * первыми в порядке содержимого (миссии — по порядку `missions`), за ними — свободные того же вида:
 * новый кейс встаёт на следующую свободную точку без правки макета.
 */
export const SPACE_BACKDROPS: readonly SpaceBackdrop[] = [
  {
    id: StationBackdrop.FORGE,
    tone: '#3a2414',
    size: STATION_SIZE,
    crop: FULL_FRAME,
    points: [
      // 7 стапелей: G-01, G-02, G-03, G-06, H-01, H-02, H-03.
      point(0.244, 0.476, BackdropSlot.MISSION),
      point(0.351, 0.476, BackdropSlot.MISSION),
      point(0.459, 0.476, BackdropSlot.MISSION),
      point(0.566, 0.476, BackdropSlot.MISSION),
      point(0.673, 0.476, BackdropSlot.MISSION),
      point(0.781, 0.476, BackdropSlot.MISSION),
      point(0.868, 0.476, BackdropSlot.MISSION),
      // Свободные: башня, платформа справа.
      point(0.29, 0.1, BackdropSlot.MISSION),
      point(0.81, 0.3, BackdropSlot.MISSION),
    ],
  },
  {
    id: StationBackdrop.HELIX,
    tone: '#0f3238',
    bright: true,
    size: STATION_SIZE,
    crop: FULL_FRAME,
    points: [
      // G-05 — центральный купол; «Компетенции» — левый купол.
      point(0.498, 0.33, BackdropSlot.MISSION),
      point(0.166, 0.347, BackdropSlot.SECTION),
      // Свободные купола.
      point(0.293, 0.503, BackdropSlot.MISSION),
      point(0.8, 0.42, BackdropSlot.MISSION),
      point(0.713, 0.538, BackdropSlot.MISSION),
      point(0.31, 0.27, BackdropSlot.MISSION),
    ],
  },
  {
    id: StationBackdrop.CHRONOS,
    tone: '#271c40',
    size: STATION_SIZE,
    crop: FULL_FRAME,
    points: [
      // G-04 — нижние диски; «Архив» — верхний диск.
      point(0.42, 0.59, BackdropSlot.MISSION),
      point(0.39, 0.278, BackdropSlot.SECTION),
      // Свободные: левая и правая платформы, шпиль, нижняя консоль.
      point(0.1, 0.38, BackdropSlot.MISSION),
      point(0.78, 0.6, BackdropSlot.MISSION),
      point(0.39, 0.1, BackdropSlot.MISSION),
      point(0.29, 0.66, BackdropSlot.MISSION),
    ],
  },
  {
    id: StationBackdrop.ASTERION,
    tone: '#0f2444',
    size: STATION_SIZE,
    crop: FULL_FRAME,
    points: [
      // Инженерный и творческий отсеки.
      point(0.625, 0.625, BackdropSlot.BAY),
      point(0.225, 0.52, BackdropSlot.BAY),
      // Свободные: голо-ядро хаба, купол, модуль справа, док.
      point(0.5, 0.35, BackdropSlot.BAY),
      point(0.215, 0.31, BackdropSlot.BAY),
      point(0.88, 0.47, BackdropSlot.BAY),
      point(0.78, 0.8, BackdropSlot.BAY),
    ],
  },
  {
    id: StationBackdrop.NEXUS,
    tone: '#12301f',
    size: STATION_SIZE,
    crop: FULL_FRAME,
    points: [
      // H-04 — центральный кристалл; «Профиль» — правый кристалл.
      point(0.469, 0.243, BackdropSlot.MISSION),
      // oxlint-disable-next-line approx-constant -- доля кадра из карты точек, не ln 2.
      point(0.693, 0.556, BackdropSlot.SECTION),
      // Свободные кристаллы и левый док.
      point(0.2, 0.31, BackdropSlot.MISSION),
      point(0.77, 0.31, BackdropSlot.MISSION),
      point(0.18, 0.62, BackdropSlot.MISSION),
      point(0.33, 0.42, BackdropSlot.MISSION),
    ],
  },
  {
    id: StationBackdrop.RELAY,
    tone: '#1c2c3c',
    bright: true,
    size: STATION_SIZE,
    crop: FULL_FRAME,
    points: [
      // Каналы: Email — средняя антенна, Telegram — правая, Резюме — верхняя.
      point(0.586, 0.538, BackdropSlot.CHANNEL),
      point(0.752, 0.41, BackdropSlot.CHANNEL),
      point(0.512, 0.208, BackdropSlot.CHANNEL),
      // Свободные: левая антенна, шпиль.
      point(0.234, 0.33, BackdropSlot.CHANNEL),
      point(0.45, 0.05, BackdropSlot.CHANNEL),
    ],
  },
  {
    id: StationBackdrop.ECHO,
    tone: '#2a1438',
    size: { width: 1536, height: 864 },
    // Кадр как в макете: `CROP [[0.81,0,0],[0,0.9,0]]` — правый и нижний края срезаны.
    crop: { x: 0, y: 0, width: 0.81, height: 0.9 },
    points: [
      // Фрагменты сигнала 1–5: левая консоль, нижний шпиль, правый шпиль, ангар, маяк.
      point(0.127, 0.556, BackdropSlot.FRAGMENT),
      point(0.381, 0.747, BackdropSlot.FRAGMENT),
      point(0.586, 0.174, BackdropSlot.FRAGMENT),
      point(0.557, 0.625, BackdropSlot.FRAGMENT),
      point(0.381, 0.122, BackdropSlot.FRAGMENT),
      // Свободная: сломанная стыковочная штанга.
      point(0.7, 0.65, BackdropSlot.FRAGMENT),
    ],
  },
  {
    id: GalaxyBackdrop.HOLOTABLE,
    tone: '#0c1c3c',
    size: { width: 1440, height: 900 },
    crop: FULL_FRAME,
    points: [
      // Площадки станций на голо-столе (макет 1:41) в порядке секторов: FORGE, HELIX, CHRONOS,
      // ASTERION, NEXUS, RELAY, ECHO.
      point(0.708, 0.748, BackdropSlot.STATION),
      point(0.81, 0.454, BackdropSlot.STATION),
      point(0.59, 0.342, BackdropSlot.STATION),
      point(0.146, 0.469, BackdropSlot.STATION),
      point(0.295, 0.759, BackdropSlot.STATION),
      point(0.359, 0.333, BackdropSlot.STATION),
      point(0.878, 0.333, BackdropSlot.STATION),
    ],
  },
  {
    // Лаборатория (концепт G): на экранах песочниц — фоном в расфокусе, без меток; на миссии
    // (макет 1:49) — метки слоёв на пультах вокруг цилиндра и челленджа на ядре, в порядке
    // `MissionLayer`: сводка — левый пульт, глубина — передний, исследование — правый край
    // центрального (правый пульт на узком десктопе уходит под панель слоя).
    id: RoomBackdrop.LAB,
    tone: '#0d2a36',
    size: { width: 1536, height: 864 },
    crop: FULL_FRAME,
    points: [
      point(0.335, 0.63, BackdropSlot.LAYER),
      point(0.5, 0.715, BackdropSlot.LAYER),
      point(0.625, 0.6, BackdropSlot.LAYER),
      point(0.585, 0.25, BackdropSlot.LAYER),
    ],
  },
  {
    // Планета на туманности (концепт E): только фон HUD-экранов в расфокусе, меток нет.
    id: VistaBackdrop.PLANET,
    tone: '#1e1844',
    size: { width: 1536, height: 864 },
    crop: FULL_FRAME,
    points: [],
  },
];
