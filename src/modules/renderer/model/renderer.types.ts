import type {
  CameraTransition,
  QualityPreset,
  RenderErrorCode,
  RenderMode,
  RenderPreference,
  SceneKind,
  SceneNodeKind,
} from './renderer.enums.ts';

/** Положение в нормализованных координатах сцены: x, y в [0, 1]; z — глубина, 2D её игнорирует. */
export type ScenePoint = {
  x: number;
  y: number;
  z: number;
};

/** Выбираемый объект сцены. `label` уже локализован приложением — renderer не знает о текстах. */
export type SceneNode = {
  id: string;
  kind: SceneNodeKind;
  label: string;
  position: ScenePoint;
};

/**
 * Типизированное описание сцены: что показать, без деталей отрисовки. Одно и то же описание
 * получают 3D-, lite- и 2D-реализации.
 */
export type SceneDescriptor = {
  kind: SceneKind;
  /** ID сектора/станции для `sector` и `station`; для галактики не задаётся. */
  focusId?: string;
  nodes: readonly SceneNode[];
};

/** Запрос камеры: на какой объект навести; без `targetId` — общий план сцены. */
export type CameraRequest = {
  targetId?: string;
  transition: CameraTransition;
};

export type RenderError = {
  code: RenderErrorCode;
  /** Техническое сообщение для логов, пользователю не показывается. */
  message: string;
};

/** Что известно об устройстве; отсутствующее значение — браузер не сообщает. */
export type RenderCapabilities = {
  webgl: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  deviceMemoryGb?: number;
  cpuCores?: number;
};

/** Источник сведений об устройстве; в тестах подменяется. */
export type CapabilityEnvironment = {
  matchMedia?: (query: string) => { matches: boolean };
  navigator?: {
    hardwareConcurrency?: number;
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  createCanvas?: () => { getContext: (contextId: string) => unknown };
};

export type RenderModeRequest = {
  preference: RenderPreference;
  capabilities: RenderCapabilities;
  /** Режимы, которые уже упали в этой сессии; к ним не возвращаемся. */
  failedModes?: readonly RenderMode[];
};

/**
 * Props, которые принимает компонент любой реализации renderer (render host). HTML-оверлей
 * (HUD, подписи, панели) передаётся слотами и не зависит от реализации.
 */
export type RenderHostProps = {
  scene: SceneDescriptor;
  camera: CameraRequest;
  quality: QualityPreset;
  reducedMotion: boolean;
};

/** События render host (kebab-case для `defineEmits`). */
export type RenderHostEmits = {
  /** Пользователь выбрал объект сцены — мышью, касанием или с клавиатуры. */
  select: [id: string];
  /** Камера пришла к цели (для `cut` — сразу после смены). */
  'flight-done': [request: CameraRequest];
  error: [error: RenderError];
  /** Сцена отрисована и готова к взаимодействию. */
  ready: [mode: RenderMode];
};
