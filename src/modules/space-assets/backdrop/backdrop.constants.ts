import {
  BackdropSlot,
  GalaxyBackdrop,
  RoomBackdrop,
  StationBackdrop,
  VistaBackdrop,
} from '../registry';
import {
  ASTERION_EFFECTS,
  CASE_G01_EFFECTS,
  CASE_G02_EFFECTS,
  CASE_G03_EFFECTS,
  CASE_G04_EFFECTS,
  CASE_G05_EFFECTS,
  CASE_G06_EFFECTS,
  CASE_H01_EFFECTS,
  CASE_H02_EFFECTS,
  CASE_H03_EFFECTS,
  CASE_H04_EFFECTS,
  CHRONOS_EFFECTS,
  ECHO_EFFECTS,
  FORGE_EFFECTS,
  GALAXY_EFFECTS,
  HELIX_EFFECTS,
  LAB_EFFECTS,
  NEXUS_EFFECTS,
  RELAY_EFFECTS,
} from './liveEffects.constants.ts';
import type { BackdropPoint, FrameRect, PixelSize, SpaceBackdrop } from '../registry';

/** Кадр без обрезки — вся картинка (`FILL` в макетах). */
export const FULL_FRAME: FrameRect = { x: 0, y: 0, width: 1, height: 1 };

/** Размер исходников станций. */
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
    effects: FORGE_EFFECTS,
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
    effects: HELIX_EFFECTS,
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
    effects: CHRONOS_EFFECTS,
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
    effects: ASTERION_EFFECTS,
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
    effects: NEXUS_EFFECTS,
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
    effects: RELAY_EFFECTS,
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
    size: STATION_SIZE,
    // Снизу у картинки тёмная полоса-рамка — срезаем.
    crop: { x: 0, y: 0, width: 1, height: 0.955 },
    effects: ECHO_EFFECTS,
    points: [
      // Фрагменты сигнала 1–5: левая консоль, нижний шпиль, правый шпиль, левый шпиль, маяк.
      point(0.15, 0.44, BackdropSlot.FRAGMENT),
      point(0.5, 0.86, BackdropSlot.FRAGMENT),
      point(0.72, 0.3, BackdropSlot.FRAGMENT),
      point(0.28, 0.24, BackdropSlot.FRAGMENT),
      point(0.5, 0.37, BackdropSlot.FRAGMENT),
      // Свободная: правый ангар кольца.
      point(0.83, 0.45, BackdropSlot.FRAGMENT),
    ],
  },
  {
    id: GalaxyBackdrop.SYSTEM,
    tone: '#0c1c3c',
    // Картинка автора уменьшена до 68%, сдвинута влево и дорисована космосом по
    // краям: углы под HUD свободны.
    size: { width: 2459, height: 1384 },
    crop: FULL_FRAME,
    effects: GALAXY_EFFECTS,
    points: [
      // Станции у своих планет в порядке секторов: FORGE, HELIX, CHRONOS, ASTERION, NEXUS,
      // RELAY, ECHO (за внешней орбитой).
      point(0.264, 0.327, BackdropSlot.STATION),
      point(0.522, 0.296, BackdropSlot.STATION),
      point(0.662, 0.422, BackdropSlot.STATION),
      point(0.152, 0.514, BackdropSlot.STATION),
      point(0.271, 0.684, BackdropSlot.STATION),
      point(0.563, 0.602, BackdropSlot.STATION),
      point(0.694, 0.725, BackdropSlot.STATION),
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
    effects: LAB_EFFECTS,
    points: [
      point(0.335, 0.63, BackdropSlot.LAYER),
      point(0.5, 0.715, BackdropSlot.LAYER),
      point(0.625, 0.6, BackdropSlot.LAYER),
      point(0.585, 0.25, BackdropSlot.LAYER),
    ],
  },
  {
    // Метки — не правее u ≈ 0.55: на десктопе 1280 панель слоя начинается с u ≈ 0.65, подпись
    // идёт вправо от точки.
    // Лаборатория кейса G-01 (9.R15) — пещера-серверная: эмиттер — кольцо в мостике слева; пульты у кольца и мост, челлендж — башня реле. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_G01,
    tone: '#1a2237',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_G01_EFFECTS,
    points: [
      point(0.125, 0.59, BackdropSlot.LAYER),
      point(0.42, 0.6, BackdropSlot.LAYER),
      point(0.47, 0.37, BackdropSlot.LAYER),
      point(0.57, 0.27, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса G-02 (9.R15) — чистая комната: эмиттер — стеклянная плита на столе; планшеты и стойки стола, челлендж — планшет слева (манипулятор вверху уходил под шапку миссии, 10.S8c). Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_G02,
    tone: '#1f3756',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_G02_EFFECTS,
    points: [
      point(0.15, 0.53, BackdropSlot.LAYER),
      point(0.47, 0.58, BackdropSlot.LAYER),
      point(0.4, 0.69, BackdropSlot.LAYER),
      point(0.09, 0.58, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса G-03 (9.R15) — сборка в невесомости: эмиттер — рамка в манипуляторах; мониторы платформы. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_G03,
    tone: '#363e2f',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_G03_EFFECTS,
    points: [
      point(0.12, 0.625, BackdropSlot.LAYER),
      point(0.25, 0.645, BackdropSlot.LAYER),
      point(0.46, 0.72, BackdropSlot.LAYER),
      point(0.5, 0.775, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса G-04 (9.R15c) — заводской цех, ставший лабораторией: эмиттер — латунная
    // линза на старой машине слева; бирюзовая колонна, маховик машины, решётка вентилятора,
    // челлендж — высокий бак на машине. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_G04,
    tone: '#221a14',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_G04_EFFECTS,
    points: [
      point(0.17, 0.6, BackdropSlot.LAYER),
      point(0.43, 0.72, BackdropSlot.LAYER),
      point(0.32, 0.78, BackdropSlot.LAYER),
      point(0.48, 0.58, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса G-05 (9.R15) — амфитеатр ревью: эмиттер — круглый стол; планшеты стола и первого ряда, челлендж — лампа первого ряда. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_G05,
    tone: '#232a31',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_G05_EFFECTS,
    points: [
      point(0.4, 0.565, BackdropSlot.LAYER),
      point(0.54, 0.57, BackdropSlot.LAYER),
      point(0.375, 0.74, BackdropSlot.LAYER),
      point(0.5, 0.76, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса G-06 (9.R15) — пульт над стадионом: эмиттер — линза в пульте слева; экраны и клавиши пульта, челлендж — круглый экран слева (верхний монитор уходил под шапку миссии, 10.S8c). Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_G06,
    tone: '#392824',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_G06_EFFECTS,
    points: [
      point(0.18, 0.62, BackdropSlot.LAYER),
      point(0.46, 0.61, BackdropSlot.LAYER),
      point(0.5, 0.7, BackdropSlot.LAYER),
      point(0.105, 0.63, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса H-01 (9.R15b) — оранжерея-библиотека: эмиттер — латунная сфера на
    // столе слева; книги и планшет стола, открытая книга, челлендж — кристаллы на полке. Метки в
    // порядке `MissionLayer`.
    id: RoomBackdrop.CASE_H01,
    tone: '#261b12',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_H01_EFFECTS,
    points: [
      point(0.13, 0.66, BackdropSlot.LAYER),
      point(0.43, 0.665, BackdropSlot.LAYER),
      point(0.49, 0.755, BackdropSlot.LAYER),
      point(0.11, 0.22, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса H-02 (9.R15b) — ателье: эмиттер — круглая платформа на верстаке под
    // кольцевой лампой слева; планшет, инструменты и лоток верстака, челлендж — кристалл на
    // витрине. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_H02,
    tone: '#3a2018',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_H02_EFFECTS,
    points: [
      point(0.1, 0.62, BackdropSlot.LAYER),
      point(0.5, 0.6, BackdropSlot.LAYER),
      point(0.45, 0.69, BackdropSlot.LAYER),
      point(0.11, 0.16, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса H-03 (9.R15b) — детская лаборатория-дерево: эмиттер — светящееся кольцо
    // в полу по центру слева; мишка на лежанке, ящик на полке, телескоп, челлендж — кольцевая
    // лампа на потолке. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_H03,
    tone: '#3a2e20',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_H03_EFFECTS,
    points: [
      point(0.19, 0.55, BackdropSlot.LAYER),
      point(0.14, 0.39, BackdropSlot.LAYER),
      point(0.27, 0.41, BackdropSlot.LAYER),
      point(0.3, 0.09, BackdropSlot.LAYER),
    ],
  },
  {
    // Лаборатория кейса H-04 (9.R15c) — обсерватория над архивом: эмиттер — хрустальный
    // постамент под открытым куполом слева; армиллярная сфера, светящаяся колба на столе, глобус,
    // челлендж — синяя ниша на галерее. Метки в порядке `MissionLayer`.
    id: RoomBackdrop.CASE_H04,
    tone: '#1a2033',
    size: { width: 1672, height: 941 },
    crop: FULL_FRAME,
    effects: CASE_H04_EFFECTS,
    points: [
      point(0.11, 0.5, BackdropSlot.LAYER),
      point(0.245, 0.69, BackdropSlot.LAYER),
      point(0.515, 0.7, BackdropSlot.LAYER),
      point(0.5, 0.5, BackdropSlot.LAYER),
    ],
  },
  {
    // Планета на туманности (концепт E): только фон HUD-экранов в расфокусе, меток нет; живая
    // сцена без слоёв — облака и край атмосферы.
    id: VistaBackdrop.PLANET,
    tone: '#1e1844',
    size: { width: 1536, height: 864 },
    crop: FULL_FRAME,
    points: [],
    live: true,
  },
];
