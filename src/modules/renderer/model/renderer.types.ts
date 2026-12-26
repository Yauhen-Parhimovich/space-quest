import type {
  BodySurface,
  CameraTransition,
  NodeShape,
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
  /** Вид объекта; без него — стандартный шар реализации. */
  shape?: NodeShape;
  /** Зерно вида (целое): объекты одного вида с разным зерном выглядят по-разному. */
  seed?: number;
};

/**
 * Вид центрального тела сектора/станции. Цвета (CSS `#rrggbb`): блик на освещённой стороне,
 * основной тон и тень. Остальное задаёт характер планеты: поверхность, облака, кольца и зерно
 * узора — у каждой системы свой. Приложение задаёт их по своему контенту; 2D пока их не
 * использует, станция берёт только цвета.
 */
export type SceneBody = {
  light: string;
  base: string;
  shadow: string;
  /** Узор поверхности; без него — ровная матовая сфера. */
  surface?: BodySurface;
  /** Слой облаков над поверхностью. */
  clouds?: boolean;
  /** Кольца вокруг планеты. */
  rings?: boolean;
  /** Зерно узора (целое): одна поверхность с разным зерном выглядит по-разному. */
  seed?: number;
  /**
   * Карта поверхности — id в реестре ассетов реализации: рисунок реального тела в цветах палитры
   * вместо узора `surface` (он остаётся, пока карта грузится или если она не загрузилась).
   * Реализация без ассетов (2D) её не использует.
   */
  map?: string;
};

/**
 * Декоративные огни станции (CSS-цвета `#rrggbb`): по цвету на каждый освещённый отсек и маяк.
 * Что зажигать, решает приложение; renderer только рисует.
 */
export type SceneStationLights = {
  /** Освещённые отсеки по порядку; пустой список — все отсеки тёмные. */
  bays: readonly string[];
  /** Маяк над станцией; без него маяка нет. */
  beacon?: string;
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
  /** Огни станции (только `station`); без них станция тёмная. */
  lights?: SceneStationLights;
  nodes: readonly SceneNode[];
};

/**
 * Корабль свободного полёта: положение в координатах сцены и курс в радианах (0 — вверх по
 * экрану, по часовой стрелке). Невыбираемый объект: управляет им приложение.
 */
export type SceneShip = {
  position: ScenePoint;
  heading: number;
  /** Окраска корпуса (CSS-цвет `#rrggbb`); без неё — базовый цвет реализации. */
  hull?: string;
  /** След двигателя за кораблём. */
  trail?: boolean;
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
  /** WebGL есть, но без аппаратного ускорения (SwiftShader и т. п.): 3D идёт на процессоре. */
  softwareRendering: boolean;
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
  createCanvas?: () => { getContext: (contextId: string) => WebglProbe | null | undefined };
};

/** Итог пробы WebGL-контекста: имя рендерера (пустое, если браузер его скрывает). */
export type WebglProbe = { renderer?: string };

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
