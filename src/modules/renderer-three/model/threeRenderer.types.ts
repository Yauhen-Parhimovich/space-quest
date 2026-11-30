import type { SceneDescriptor } from '@modules/renderer';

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

/** Что пресет качества значит для 3D: сглаживание, плотность пикселей, звёзды, детализация. */
export type ThreeQuality = {
  antialias: boolean;
  maxPixelRatio: number;
  starCount: number;
  segments: number;
};

/** Цвета сцены — из дизайн-токенов, в формате, который понимает Three.js. */
export type ThreePalette = {
  background: string;
  node: string;
  target: string;
  route: string;
  star: string;
  body: string;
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
  onContextLost: () => void;
};

/** Императивная 3D-сцена; компонент управляет ею, Vue-реактивность внутрь не проникает. */
export type ThreeStage = {
  setScene: (scene: SceneDescriptor) => void;
  /** Навести камеру; `true` — камера пришла, `false` — перелёт прерван новым запросом. */
  focus: (targetId: string | undefined, durationMs: number) => Promise<boolean>;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};
