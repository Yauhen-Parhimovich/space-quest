import { RoomBackdrop } from '@modules/space-assets';

import {
  buildClientPathCore,
  buildGenerationsCore,
  buildIterationSpiralCore,
  buildMetadataInterpreterCore,
  buildMigrationFrontCore,
  buildReuseNetworkCore,
  buildRuleTiersCore,
  buildScreenTimeClockCore,
  buildSingleSourceCore,
} from './cores';
import { MissionLayer } from './mission.enums.ts';
import type { MissionCoreRegistry, MissionRoom, MissionRoomRegistry } from './mission.types.ts';

/**
 * Общая лаборатория (концепт G, фон `room-lab`) — комната кейса без своей. Нарисованное ядро
 * в её стеклянном цилиндре гасится затемнением `glass`, как «пустой цилиндр» на доске 23:390;
 * поле ядра — внутри цилиндра с отступами доски. Мобильный кадр (макет 1:51): цилиндр по центру
 * между шапкой и нижней панелью слоя, фокус — центр ядра.
 */
export const MISSION_LAB_ROOM: MissionRoom = {
  backdrop: RoomBackdrop.LAB,
  core: { from: { u: 0.4, v: 0.072 }, to: { u: 0.604, v: 0.545 } },
  glass: { from: { u: 0.388, v: 0.05 }, to: { u: 0.616, v: 0.56 } },
  focus: { u: 0.5, v: 0.3 },
  portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
};

/**
 * Свои лаборатории кейсов (9.R15, `space-prompts.md` §4): фон, поле ядра над эмиттером комнаты
 * и кадр. Заполняется по мере готовности картинок; остальные кейсы — в общей лаборатории.
 */
export const MISSION_ROOMS: MissionRoomRegistry = {
  // Пещера-серверная: голограмма (10.S8) над кольцом в мостике; `core` её не касается.
  'G-01': {
    backdrop: RoomBackdrop.CASE_G01,
    core: { from: { u: 0.173, v: 0.2 }, to: { u: 0.367, v: 0.66 } },
    focus: { u: 0.27, v: 0.43 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Чистая комната: ядро над стеклянной плитой; за ним лазеры и колонна — с тенью.
  'G-02': {
    backdrop: RoomBackdrop.CASE_G02,
    core: { from: { u: 0.22, v: 0.28 }, to: { u: 0.38, v: 0.66 } },
    veil: true,
    focus: { u: 0.3, v: 0.47 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Невесомость: ядро в рамке манипуляторов; фон плотный — с тенью.
  'G-03': {
    backdrop: RoomBackdrop.CASE_G03,
    core: { from: { u: 0.299, v: 0.26 }, to: { u: 0.471, v: 0.67 } },
    veil: true,
    focus: { u: 0.385, v: 0.465 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Старый цех: ядро на латунной линзе машины, верх — в тёмной колонне; за линзой машина — с тенью.
  'G-04': {
    backdrop: RoomBackdrop.CASE_G04,
    core: { from: { u: 0.25, v: 0.27 }, to: { u: 0.43, v: 0.68 } },
    veil: true,
    focus: { u: 0.34, v: 0.475 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Амфитеатр: ядро над круглым столом; за ним окно с планетой — с тенью.
  'G-05': {
    backdrop: RoomBackdrop.CASE_G05,
    core: { from: { u: 0.393, v: 0.11 }, to: { u: 0.587, v: 0.57 } },
    veil: true,
    focus: { u: 0.49, v: 0.34 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Пульт над стадионом: ядро над линзой; за ним светлая арена — с тенью.
  'G-06': {
    backdrop: RoomBackdrop.CASE_G06,
    core: { from: { u: 0.215, v: 0.18 }, to: { u: 0.426, v: 0.68 } },
    veil: true,
    focus: { u: 0.321, v: 0.43 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Оранжерея-библиотека: ядро над латунной сферой; за ним лампа и купол — с тенью.
  'H-01': {
    backdrop: RoomBackdrop.CASE_H01,
    core: { from: { u: 0.2, v: 0.12 }, to: { u: 0.39, v: 0.56 } },
    veil: true,
    focus: { u: 0.295, v: 0.34 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Ателье: ядро между платформой и кольцевой лампой; за ним стена инструментов — с тенью.
  'H-02': {
    backdrop: RoomBackdrop.CASE_H02,
    core: { from: { u: 0.265, v: 0.28 }, to: { u: 0.43, v: 0.64 } },
    veil: true,
    focus: { u: 0.347, v: 0.46 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Детская лаборатория: ядро над кольцом в полу; за ним окно с планетой и стеллажи — с тенью.
  'H-03': {
    backdrop: RoomBackdrop.CASE_H03,
    core: { from: { u: 0.3, v: 0.28 }, to: { u: 0.49, v: 0.72 } },
    veil: true,
    focus: { u: 0.395, v: 0.5 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Обсерватория: ядро на хрустальном постаменте — кристалл светит сквозь него; с тенью.
  'H-04': {
    backdrop: RoomBackdrop.CASE_H04,
    core: { from: { u: 0.24, v: 0.28 }, to: { u: 0.42, v: 0.7 } },
    veil: true,
    focus: { u: 0.33, v: 0.49 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
};

/** Время статичного кадра ядра (2D, low, reduced motion), с. */
export const CORE_STATIC_TIME = 0;

/**
 * Реестр голо-ядер по id кейса (доска 23:390): у каждого кейса своя метафора его сути. Кейс с
 * нарисованной голограммой (`MISSION_HOLOGRAMS`, 10.S8) из реестра уходит; кейс без ядра и без
 * голограммы показывает нарисованное ядро фона.
 */
export const MISSION_CORES: MissionCoreRegistry = {
  'G-02': buildRuleTiersCore,
  'G-03': buildMetadataInterpreterCore,
  'G-04': buildMigrationFrontCore,
  'G-05': buildReuseNetworkCore,
  'G-06': buildGenerationsCore,
  'H-01': buildIterationSpiralCore,
  'H-02': buildClientPathCore,
  'H-03': buildScreenTimeClockCore,
  'H-04': buildSingleSourceCore,
};

/** Слои, которые считает счётчик «изучено»; челлендж необязателен. */
export const STUDY_LAYERS: readonly MissionLayer[] = [
  MissionLayer.BRIEF,
  MissionLayer.ENGINEERING,
  MissionLayer.EXPLORE,
];

/** Доля кадра, правее которой подпись метки на пульте ставится слева от точки — не под панель. */
export const LABEL_FLIP_U = 0.6;

/** Клавиши выбора слоя: 1–3. */
export const LAYER_KEYS: Readonly<Record<string, MissionLayer>> = {
  '1': MissionLayer.BRIEF,
  '2': MissionLayer.ENGINEERING,
  '3': MissionLayer.EXPLORE,
};
