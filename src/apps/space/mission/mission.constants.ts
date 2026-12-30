import { RoomBackdrop } from '@modules/space-assets';

import { MissionLayer } from './mission.enums.ts';
import type { MissionRoom, MissionRoomRegistry } from './mission.types.ts';

/**
 * Общая лаборатория (концепт G, фон `room-lab`) — комната кейса без своей (сейчас своя есть у
 * всех): в стеклянном цилиндре остаётся нарисованное ядро фона. Мобильный кадр (макет 1:51):
 * цилиндр по центру между шапкой и нижней панелью слоя, фокус — центр ядра.
 */
export const MISSION_LAB_ROOM: MissionRoom = {
  backdrop: RoomBackdrop.LAB,
  focus: { u: 0.5, v: 0.3 },
  portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
};

/**
 * Свои лаборатории кейсов (9.R15, `space-prompts.md` §4): фон и кадр; голограмма кейса садится
 * на проектор комнаты по своей записи в `MISSION_HOLOGRAMS` (10.S8).
 */
export const MISSION_ROOMS: MissionRoomRegistry = {
  // Пещера-серверная: голограмма (10.S8) над кольцом в мостике.
  'G-01': {
    backdrop: RoomBackdrop.CASE_G01,
    focus: { u: 0.27, v: 0.43 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Чистая комната: голограмма (10.S8) на стеклянной плите.
  'G-02': {
    backdrop: RoomBackdrop.CASE_G02,
    focus: { u: 0.3, v: 0.47 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Невесомость: голограмма (10.S8) в рамке манипуляторов.
  'G-03': {
    backdrop: RoomBackdrop.CASE_G03,
    focus: { u: 0.385, v: 0.465 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Старый цех: голограмма (10.S8) на латунной линзе машины.
  'G-04': {
    backdrop: RoomBackdrop.CASE_G04,
    focus: { u: 0.34, v: 0.475 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Амфитеатр: голограмма (10.S8) над круглым столом.
  'G-05': {
    backdrop: RoomBackdrop.CASE_G05,
    focus: { u: 0.49, v: 0.34 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Пульт над стадионом: голограмма (10.S8) над линзой.
  'G-06': {
    backdrop: RoomBackdrop.CASE_G06,
    focus: { u: 0.321, v: 0.43 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Оранжерея-библиотека: голограмма (10.S8) над латунной сферой.
  'H-01': {
    backdrop: RoomBackdrop.CASE_H01,
    focus: { u: 0.295, v: 0.34 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Ателье: голограмма (10.S8) между платформой и лампой.
  'H-02': {
    backdrop: RoomBackdrop.CASE_H02,
    focus: { u: 0.347, v: 0.46 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Детская лаборатория: голограмма (10.S8) над кольцом в полу.
  'H-03': {
    backdrop: RoomBackdrop.CASE_H03,
    focus: { u: 0.395, v: 0.5 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
  // Обсерватория: голограмма (10.S8) на кристалле постамента.
  'H-04': {
    backdrop: RoomBackdrop.CASE_H04,
    focus: { u: 0.33, v: 0.49 },
    portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
  },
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
