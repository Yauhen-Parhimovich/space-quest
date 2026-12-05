import type { SceneBody, SceneDescriptor, SceneShip } from '@modules/renderer';

import type { AssetTier } from '../assets';

/** Точка в мировых координатах Three.js. */
export type WorldPoint = {
  x: number;
  y: number;
  z: number;
};

/** Положение камеры и точка, на которую она смотрит. */
export type CameraPose = {
  position: WorldPoint;
  target: WorldPoint;
};

/**
 * Что пресет качества значит для 3D: сглаживание, плотность пикселей, звёзды, детализация
 * геометрии, число октав шума в узорах поверхностей (стоимость каждого пикселя тела), детали
 * станции (ось, панели, модули), набор файлов ассетов (лёгкий — меньшие текстуры), октавы
 * шума туманности фона, bloom с тонмаппингом (постобработка — дополнительные проходы по кадру) и
 * модели glTF корабля и станции (без них — процедурные из примитивов, без трафика).
 */
export type ThreeQuality = {
  antialias: boolean;
  maxPixelRatio: number;
  starCount: number;
  segments: number;
  surfaceOctaves: number;
  stationDetails: boolean;
  assetTier: AssetTier;
  nebulaOctaves: number;
  bloom: boolean;
  models: boolean;
};

/** Звёзды фона: тройки x, y, z, мировой размер и яркость [0, 1] каждой звезды. */
export type StarField = {
  positions: number[];
  sizes: number[];
  brightness: number[];
};

/** Цвета сцены — из дизайн-токенов, в формате, который понимает Three.js. */
export type ThreePalette = {
  background: string;
  node: string;
  target: string;
  route: string;
  star: string;
  /** Центральное тело, если сцена не задала своё (`SceneDescriptor.body`). */
  body: SceneBody;
};

/** Направленный свет: откуда светит (мировые координаты), цвет и сила. */
export type ThreeLight = {
  position: WorldPoint;
  color: string;
  intensity: number;
};

/** Объект сцены на экране: проценты от размеров холста, уже прижатые к краям. */
export type ProjectedNode = {
  id: string;
  x: number;
  y: number;
};

export type ThreeStageOptions = {
  canvas: HTMLCanvasElement;
  quality: ThreeQuality;
  palette: ThreePalette;
  /** Кадр отрисован: экранные положения объектов для HTML-кнопок поверх холста. */
  onFrame: (nodes: readonly ProjectedNode[]) => void;
  /** Контекст потерян и не восстановился за `CONTEXT_RESTORE_TIMEOUT_MS`. */
  onContextLost: () => void;
  /** Перелёт шёл медленнее бюджета кадра (`SLOW_FRAME_MS`): пора снизить качество. */
  onSlowFrames: () => void;
};

/** Отрисовка кадра: напрямую или через постобработку; размер — в CSS-пикселях холста. */
export type FrameRenderer = {
  render: () => void;
  setSize: (width: number, height: number) => void;
  dispose: () => void;
};

/** Императивная 3D-сцена; компонент управляет ею, Vue-реактивность внутрь не проникает. */
export type ThreeStage = {
  setScene: (scene: SceneDescriptor) => void;
  /** Показать корабль в точке и с курсом или убрать его (`undefined`). */
  setShip: (ship: SceneShip | undefined) => void;
  /** Навести камеру; `true` — камера пришла, `false` — перелёт прерван новым запросом. */
  focus: (targetId: string | undefined, durationMs: number) => Promise<boolean>;
  /** Пропустить идущий перелёт: камера сразу у цели; `false` — перелёта не было. */
  skipFlight: () => boolean;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

/** Кэш ресурсов с вытеснением давно не использованных сверх лимита. */
export type ResourceCache<T> = {
  /** Ресурс по ключу: из кэша или созданный `create`. */
  acquire: (key: string, create: () => T) => T;
  /** Освободить лишнее сверх лимита, не трогая ключи текущей сцены. */
  trim: (active: ReadonlySet<string>) => void;
  /** Освободить всё. */
  clear: () => void;
  getSize: () => number;
};

export type ContextGuardOptions = {
  timeoutMs: number;
  /** Контекст потерян: остановить отрисовку и ждать восстановления. */
  onLost: () => void;
  /** Контекст вернулся вовремя: перерисовать сцену. */
  onRestored: () => void;
  /** Контекст не вернулся за `timeoutMs`: сцену считаем упавшей. */
  onGiveUp: () => void;
};

/**
 * Исходники шейдеров, которые Three.js передаёт в `onBeforeCompile`: узоры поверхностей
 * дописывают в них свой код и uniforms.
 */
export type ShaderSource = {
  vertexShader: string;
  fragmentShader: string;
  uniforms: Record<string, { value: unknown }>;
};
