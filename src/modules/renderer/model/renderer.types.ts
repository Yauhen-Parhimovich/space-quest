import type {
  CameraTransition,
  QualityPreset,
  RenderErrorCode,
  RenderMode,
  RenderPreference,
  SceneKind,
  SceneNodeKind,
  SceneView,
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
 * Цвета центрального тела сектора/станции (CSS-цвета `#rrggbb`): блик на освещённой стороне,
 * основной тон и тень. Приложение задаёт их по своему контенту; 2D пока их не использует.
 */
export type SceneBody = {
  light: string;
  base: string;
  shadow: string;
};

/**
 * Типизированное описание сцены: что показать, без деталей отрисовки. Одно и то же описание
 * получают 3D-, lite- и 2D-реализации.
 */
export type SceneDescriptor = {
  kind: SceneKind;
  /** Ракурс общего плана; без него — `overview`. */
  view?: SceneView;
  /** ID сектора/станции для `sector` и `station`; для галактики не задаётся. */
  focusId?: string;
  /** Вид центрального тела `sector`/`station`; без него — нейтральные цвета реализации. */
  body?: SceneBody;
  nodes: readonly SceneNode[];
};

/**
 * Корабль свободного полёта: положение в координатах сцены и курс в радианах (0 — вверх по
 * экрану, по часовой стрелке). Невыбираемый объект: управляет им приложение.
 */
export type SceneShip = {
  position: ScenePoint;
  heading: number;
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
  /** Доступное имя сцены (уже локализовано приложением), например «Карта галактики». */
  label: string;
  camera: CameraRequest;
  quality: QualityPreset;
  reducedMotion: boolean;
  /** Корабль поверх сцены; меняется каждый кадр, поэтому сцену не пересоздаёт. */
  ship?: SceneShip;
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

/** Слоты render host: HTML-оверлей поверх сцены (HUD, панели), одинаковый для всех режимов. */
export type RenderHostSlots = { default?(): unknown };

/** 2D: точка в процентах от размеров карты. */
export type FlatPoint = {
  x: number;
  y: number;
};

/** 2D: декоративная звезда фона; `r` — радиус в единицах viewBox 0…100. */
export type FlatStar = FlatPoint & {
  id: number;
  r: number;
};

/** 2D: отрезок маршрута между соседними объектами галактики, координаты в процентах. */
export type FlatSegment = {
  id: string;
  from: FlatPoint;
  to: FlatPoint;
};
