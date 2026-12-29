import { HologramAsset } from '@modules/space-assets';

import { MissionLayer } from '../mission.enums.ts';
import { HologramMount, LabelSide } from './hologram.enums.ts';
import type { CaseHologramRegistry } from './hologram.types.ts';

/**
 * Голограммы кейсов (10.S8; макет 10.D8 — прототип `lab-holograms.html`, константа `HOLO`):
 * посадка на комнату и узлы меток слоёв. Голограмма есть у каждого из 10 кейсов. Узлы — как в
 * `HOLO`: в невысоком окне шапка миссии компактная и верх голограмм не закрывает.
 */
export const MISSION_HOLOGRAMS: CaseHologramRegistry = {
  // Пещера-серверная: остриё — на кольце в мостике; сверху три API, кольцо-шлюз, поток вниз.
  'G-01': {
    asset: HologramAsset.CASE_G01,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.503, v: 0.956 },
    base: { u: 0.27, v: 0.665 },
    height: 0.46,
    tone: '#6f8cff',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.36, v: 0.22 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.5, v: 0.48 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.7 }, side: LabelSide.START },
    },
  },
  // Чистая комната: остриё — на стеклянной плите; ярусы правил, одна цепочка подсвечена.
  'G-02': {
    asset: HologramAsset.CASE_G02,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.505, v: 0.939 },
    base: { u: 0.3, v: 0.66 },
    height: 0.38,
    tone: '#4aa8ff',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.17 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.55, v: 0.4 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.68 }, side: LabelSide.START },
    },
  },
  // Невесомость: ядро висит в квадрате манипуляторов (проектора нет) — схема, интерпретатор, форма.
  'G-03': {
    asset: HologramAsset.CASE_G03,
    size: { width: 1224, height: 1285 },
    anchor: { u: 0.5, v: 0.5 },
    base: { u: 0.385, v: 0.4 },
    height: 0.175,
    tone: '#7dff6a',
    mount: HologramMount.FRAME,
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.13 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.5, v: 0.42 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.72 }, side: LabelSide.START },
    },
  },
  // Старый цех: остриё — на латунной линзе машины; башня, слева старая часть, справа новая.
  'G-04': {
    asset: HologramAsset.CASE_G04,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.5, v: 0.96 },
    base: { u: 0.34, v: 0.68 },
    height: 0.43,
    tone: '#ffb865',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.38, v: 0.48 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.5, v: 0.3 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.62, v: 0.58 }, side: LabelSide.END },
    },
  },
  // Амфитеатр: остриё — на круглом столе; общий модуль-кристалл питает острова-приложения.
  'G-05': {
    asset: HologramAsset.CASE_G05,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.503, v: 0.964 },
    base: { u: 0.49, v: 0.575 },
    // В `HOLO` — 0.46: стол высоко, верхний остров уходил под шапку миссии даже компактную.
    height: 0.38,
    tone: '#5cc8ff',
    nodes: {
      // Кристалл и левый остров — как в `HOLO`; верхний остров — по низу чаши (верх под шапкой).
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.42 }, side: LabelSide.END },
      [MissionLayer.ENGINEERING]: { at: { u: 0.33, v: 0.43 }, side: LabelSide.START },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.24 }, side: LabelSide.END },
    },
  },
  // Пульт над стадионом: остриё — на линзе; новое поколение вокруг прежнего ядра.
  'G-06': {
    asset: HologramAsset.CASE_G06,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.501, v: 0.937 },
    base: { u: 0.3205, v: 0.68 },
    height: 0.46,
    tone: '#ff9a3c',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.45 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.66, v: 0.34 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.2, v: 0.3 }, side: LabelSide.START },
    },
  },
  // Оранжерея-библиотека: остриё — на латунной сфере; спираль итераций от ростка к цветку.
  'H-01': {
    asset: HologramAsset.CASE_H01,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.506, v: 0.924 },
    base: { u: 0.295, v: 0.56 },
    height: 0.3,
    tone: '#ffc35a',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.82 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.62, v: 0.52 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.52, v: 0.1 }, side: LabelSide.END },
    },
  },
  // Ателье: кольца внизу картинки — на платформе (своя лампа сверху срезана); путь клиента.
  'H-02': {
    asset: HologramAsset.CASE_H02,
    size: { width: 1122, height: 1402 },
    anchor: { u: 0.507, v: 0.9 },
    base: { u: 0.3475, v: 0.655 },
    height: 0.36,
    tone: '#ff8fb0',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.68 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.5, v: 0.46 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.27 }, side: LabelSide.START },
    },
  },
  // Детская лаборатория: свой диск-излучатель — в центре кольца в полу; часы экранного времени.
  'H-03': {
    asset: HologramAsset.CASE_H03,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.501, v: 0.915 },
    base: { u: 0.395, v: 0.745 },
    height: 0.44,
    tone: '#9effc0',
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.22, v: 0.3 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.5, v: 0.28 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.6 }, side: LabelSide.START },
    },
  },
  // Обсерватория: нарисованный кристалл — на настоящем кристалле постамента; источник и две ветви.
  'H-04': {
    asset: HologramAsset.CASE_H04,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.505, v: 0.76 },
    base: { u: 0.33, v: 0.53 },
    height: 0.38,
    tone: '#6fb6ff',
    mount: HologramMount.CRYSTAL,
    nodes: {
      [MissionLayer.BRIEF]: { at: { u: 0.5, v: 0.76 }, side: LabelSide.END },
      [MissionLayer.ENGINEERING]: { at: { u: 0.26, v: 0.26 }, side: LabelSide.START },
      [MissionLayer.EXPLORE]: { at: { u: 0.72, v: 0.22 }, side: LabelSide.END },
    },
  },
};

/** Верх конуса проектора — доля высоты голограммы от её верха. */
export const CONE_TOP = 0.38;

/** Полуширина конуса у верха — доля ширины голограммы. */
export const CONE_HALF_WIDTH = 0.42;

/** Радиус свечения у точки посадки — доля ширины голограммы. */
export const POOL_RADIUS = 0.32;

/** Радиус свечения поля рамки (`HologramMount.FRAME`) вокруг центра — доля ширины голограммы. */
export const FRAME_GLOW_RADIUS = 0.7;
