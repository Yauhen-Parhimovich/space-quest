import type { Component } from 'vue';

import type { FramePoint } from '@modules/renderer-three';

import type { MissionLayer } from './mission.enums.ts';

/** Прямоугольник на фоне лаборатории в долях кадра: левый верхний и правый нижний углы. */
export type CoreFrame = { from: FramePoint; to: FramePoint };

/**
 * Голо-ядро кейса — компонент SVG в поле 300×400 (как ядра на доске 23:390). Он получает время
 * анимации в секундах (в статичном кадре — постоянное) и выбранный слой миссии.
 */
export type MissionCoreView = { time: number; layer: MissionLayer };

/** Реестр ядер: id кейса → компонент ядра; у кейса без ядра остаётся нарисованное ядро фона. */
export type MissionCoreRegistry = Readonly<Partial<Record<string, Component>>>;

/** Ярус-кольцо формы: центр по вертикали, текущий шаг ярче, условный — пунктир. */
export type TierRing = { id: string; cy: number; current: boolean; conditional: boolean };

/** Поле формы — узел на кольце; задний (за осью) тусклее. */
export type TierNode = { id: string; x: number; y: number; r: number; front: boolean };

/**
 * Доменное правило — нить между полями разных шагов: путь SVG и смещение импульса (доля длины).
 * `bypass` — нить обходит условный шаг.
 */
export type TierThread = { id: string; path: string; pulse: number; bypass: boolean };

export type RuleTiersFrame = { rings: TierRing[]; nodes: TierNode[]; threads: TierThread[] };
