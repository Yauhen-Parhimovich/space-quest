import type { FocusFraming, FramePoint, RoomBackdrop } from '@modules/space-assets';

import type { CoreStyle, CoreTag, CoreTone, MissionLayer } from './mission.enums.ts';

/** Прямоугольник на фоне лаборатории в долях кадра: левый верхний и правый нижний углы. */
export type CoreFrame = { from: FramePoint; to: FramePoint };

/**
 * Комната миссии: нарисованный фон и место голо-ядра на нём. `core` — поле SVG 300×400 над
 * эмиттером комнаты; `glass` — затемнение нарисованного ядра фона (только у общей лаборатории
 * концепта G); `veil` — мягкая тень за ядром, когда фон за ним светлый. Мобильный кадр держит
 * ядро в фокусе (`focus`).
 */
export type MissionRoom = {
  backdrop: RoomBackdrop;
  core: CoreFrame;
  glass?: CoreFrame;
  veil?: boolean;
  focus: FramePoint;
  portraitFraming: FocusFraming;
};

/** Реестр комнат: id кейса → своя лаборатория; кейс без записи берёт общую. */
export type MissionRoomRegistry = Readonly<Partial<Record<string, MissionRoom>>>;

/**
 * Фигура голо-ядра в поле SVG 300×400 (как ядра на доске 23:390): элемент, его атрибуты, тон и
 * оформление. `lit` — слой миссии, на котором фигура подсвечена.
 */
export type CoreShape = {
  id: string;
  tag: CoreTag;
  attrs: Readonly<Record<string, number | string>>;
  tone: CoreTone;
  styles: readonly CoreStyle[];
  lit?: MissionLayer;
};

/** Построитель кадра ядра по времени анимации в секундах (в статичном кадре — постоянное). */
type CoreBuilder = (time: number) => CoreShape[];

/** Реестр ядер: id кейса → построитель; у кейса без ядра остаётся нарисованное ядро фона. */
export type MissionCoreRegistry = Readonly<Partial<Record<string, CoreBuilder>>>;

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

/** Слой миссии в метке, чипе ряда и заголовке панели. */
export type MissionLayerView = {
  id: MissionLayer;
  /** «Слой 2»; у челленджа — «Челлендж». */
  tag: string;
  name: string;
  /** Подпись метки под тегом: название слоя, у челленджа — «Выбери компромисс». */
  subtitle: string;
  /** Чип ряда: «2 · Инженерная глубина», «⚑ Челлендж». */
  chip: string;
};

/**
 * Метка слоя на сцене: точка кадра (узел голограммы или пульт комнаты; без точки — не видна) и
 * сторона подписи — `start`, когда подпись слева от точки. `beside` — метка на узле голограммы:
 * подпись сбоку на высоте узла (макет 10.D8), а не над точкой, как на пульте.
 */
export type LayerMark = { id: MissionLayer; point?: FramePoint; start: boolean; beside: boolean };

/** Факт брифа: проблема, решение или результат. */
type MissionFact = { id: string; label: string; text: string };

/** Утверждение кейса с подписью статуса публикации. */
type MissionClaimView = {
  id: string;
  statement: string;
  note: string | undefined;
  status: string;
};

/** Экран миссии по кейсу: шапка, содержимое трёх слоёв и путь назад к системе. */
export type MissionView = {
  id: string;
  label: string;
  header: { eyebrow: string; title: string; lead: string };
  /** «Что вы видите» — строка о голограмме кейса; пустая, если её нет в контенте. */
  hologram: string;
  brief: MissionFact[];
  context: string;
  stack: readonly string[];
  tradeoffs: readonly string[];
  claims: MissionClaimView[];
  sector: { title: string; back: string; path: string };
  labs: Array<{ id: string; title: string }>;
};
