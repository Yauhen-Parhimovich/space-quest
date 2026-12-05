import { tokens } from '@shared/tokens';
import { QualityPreset, SceneNodeKind, SceneView } from '@modules/renderer';

import { AssetTier } from '../assets';
import type { ThreeLight, ThreePalette, ThreeQuality } from './threeRenderer.types.ts';

/**
 * Параметры 3D-сцены. Бюджеты — ориентиры для среднего ноутбука; на слабом железе качество
 * снижается само по замерам кадров (`SLOW_FRAME_MS`).
 */

/** Размеры области, в которую отображаются нормализованные координаты сцены [0, 1]. */
export const WORLD_WIDTH = 16;
export const WORLD_HEIGHT = 9;
export const WORLD_DEPTH = 4;

/** Вертикальный угол обзора камеры в градусах. */
export const CAMERA_FOV = 45;

/** Общий план: запас вокруг сцены и наклон камеры (радианы) для ощущения глубины. */
export const OVERVIEW_MARGIN = 1.15;
export const OVERVIEW_TILT = 0.3;

/** Наклон общего плана по ракурсу сцены: свободный полёт смотрит строго сверху. */
export const VIEW_TILT: Readonly<Record<SceneView, number>> = {
  [SceneView.OVERVIEW]: OVERVIEW_TILT,
  [SceneView.TOP]: 0,
};

/**
 * Корабль свободного полёта из примитивов, остриём по курсу (+y): корпус — сплюснутый конус
 * (радиус, длина, сплющивание по высоте), стреловидные крылья (размах, хорда, толщина),
 * кабина, два огня двигателя с ореолом. Габарит по длине — как у прежнего конуса.
 */
export const SHIP_HULL = { radius: 0.12, length: 0.65, flatten: 0.6 } as const;
export const SHIP_WINGS = { span: 0.62, chord: 0.34, thickness: 0.03 } as const;
export const SHIP_CANOPY = { radius: 0.06, offsetY: 0.06, color: '#9fd8ff' } as const;
export const SHIP_ENGINE = { radius: 0.045, offsetX: 0.07, color: '#ffb35c' } as const;
/**
 * Корабль на модели: поворот вокруг z (радианы) — у шаттла NASA нос смотрит в −y, а корабль
 * сцены летит остриём вдоль +y; огни двигателей — по бокам хвоста на доле его полуширины.
 */
export const SHIP_MODEL_TURN = Math.PI;
export const SHIP_MODEL_ENGINE_SPREAD = 0.35;

/** След двигателя: сколько последних точек пути держать, шаг между ними (мир) и яркость. */
export const TRAIL_POINTS = 32;
export const TRAIL_STEP = 0.12;
export const TRAIL_OPACITY = 0.7;

/** Смещение камеры от выбранного объекта при наведении. */
export const FOCUS_OFFSET = { x: 0, y: -1.5, z: 4 } as const;

/** Длительность перелёта камеры; `cut` — мгновенно. */
export const FLIGHT_DURATION_MS = 1200;

/**
 * Дуга перелёта: в середине пути камера отходит назад на эту долю расстояния между точками
 * обзора — общий план на миг открывается и снова сменяется крупным.
 */
export const FLIGHT_ARC_RATIO = 0.35;

/** Экранные положения кнопок прижимаются к краям: объект вне кадра остаётся доступным. */
export const PROJECTED_EDGE_PERCENT = 4;

export const THREE_QUALITY: Readonly<Record<QualityPreset, ThreeQuality>> = {
  [QualityPreset.HIGH]: {
    antialias: true,
    maxPixelRatio: 2,
    starCount: 1500,
    segments: 32,
    surfaceOctaves: 5,
    stationDetails: true,
    assetTier: AssetTier.FULL,
    nebulaOctaves: 4,
    bloom: true,
    models: true,
  },
  [QualityPreset.MEDIUM]: {
    antialias: true,
    maxPixelRatio: 1.5,
    starCount: 800,
    segments: 24,
    surfaceOctaves: 4,
    stationDetails: true,
    assetTier: AssetTier.FULL,
    nebulaOctaves: 3,
    bloom: true,
    models: true,
  },
  [QualityPreset.LOW]: {
    antialias: false,
    maxPixelRatio: 1,
    starCount: 300,
    segments: 12,
    surfaceOctaves: 3,
    stationDetails: false,
    assetTier: AssetTier.LIGHT,
    nebulaOctaves: 2,
    bloom: false,
    models: false,
  },
};

/** Радиусы объектов по виду; центральное тело сектора/станции крупнее. */
export const NODE_RADIUS: Readonly<Record<SceneNodeKind, number>> = {
  [SceneNodeKind.SECTOR]: 0.45,
  [SceneNodeKind.MISSION]: 0.28,
  [SceneNodeKind.STATION]: 0.4,
};
export const BODY_RADIUS = 1.4;

/** Ореол системы на карте галактики: во сколько раз он больше самой системы и его яркость. */
export const HALO_SCALE = 1.9;
export const HALO_OPACITY = 0.18;

/** Маршрут галактики — сглаженная кривая: точек на каждый отрезок между системами. */
export const ROUTE_SEGMENT_POINTS = 24;

/** Звёзды фона: зерно генератора и объём, в котором они разбросаны (за плоскостью сцены). */
export const THREE_STAR_SEED = 20261130;
export const STAR_FIELD = { width: 60, height: 40, nearZ: -6, farZ: -30 } as const;

/**
 * Слои звёзд по глубине — от них параллакс: ближний слой при движении камеры смещается сильнее
 * дальнего. У слоя доля звёзд, диапазон глубины (внутри `STAR_FIELD`), размер точки (мир) и
 * наибольшая яркость. Яркость внутри слоя — степенное распределение (`STAR_BRIGHTNESS_POWER`):
 * много тусклых звёзд и немного ярких.
 */
export const STAR_LAYERS = [
  { share: 0.6, nearZ: -18, farZ: -30, size: 0.1, brightness: 0.55 },
  { share: 0.3, nearZ: -10, farZ: -18, size: 0.14, brightness: 0.8 },
  { share: 0.1, nearZ: -6, farZ: -10, size: 0.2, brightness: 1 },
] as const;
export const STAR_BRIGHTNESS_POWER = 3;
/** Самая тусклая звезда — эта доля яркости слоя; иначе часть звёзд не видна совсем. */
export const STAR_MIN_BRIGHTNESS = 0.15;
/** Размер точки звезды на экране — мировой размер × масштаб / удаление от камеры (пиксели CSS). */
export const STAR_POINT_SCALE = 300;
/** Цвет звезды полной яркости: тусклые звёзды — доля этого цвета. */
export const STAR_COLOR = tokens.color.text.base;

/**
 * Туманность — сфера вокруг всей сцены (рисуется изнутри, за всем остальным): радиус (внутри
 * дальней плоскости камеры), два тона облаков — тёплый из акцента и холодный, масштаб узора,
 * яркость и порог, ниже которого неба не касается дымка. Число октав шума — по пресету
 * (`ThreeQuality.nebulaOctaves`).
 */
export const NEBULA_LOOK = {
  radius: 150,
  warm: tokens.color.accent.strong,
  cool: '#34477a',
  scale: 1.6,
  strength: 1.3,
  threshold: 0.44,
  seed: 3.7,
  widthSegments: 32,
} as const;

/**
 * Bloom и тонмаппинг (только на пресетах с `bloom`): сила, радиус и порог яркости свечения
 * (линейный цвет), экспозиция тонмаппинга. Маршрут галактики и выделенный объект ярче на
 * `glow` — их свет переходит порог и светится; на `low` они в обычном цвете.
 */
export const BLOOM = { strength: 0.7, radius: 0.45, threshold: 0.6, exposure: 1.05 } as const;
export const GLOW = { route: 2.2, target: 1.4 } as const;

export const THREE_PALETTE: Readonly<ThreePalette> = {
  background: tokens.color.bg.deep,
  node: tokens.color.accent.base,
  target: tokens.color.accent.soft,
  route: tokens.color.accent.strong,
  star: tokens.color.text.faint,
  body: {
    light: tokens.color.accent.soft,
    base: tokens.color.accent.strong,
    shadow: tokens.color.surface.raised,
  },
};

/**
 * Освещение: тёплый основной свет сверху слева спереди (как блик на планетах макета), холодный
 * контровой сзади — очерчивает край тела, слабый рассеянный — тень не уходит в чёрное.
 */
export const KEY_LIGHT: Readonly<ThreeLight> = {
  position: { x: -7, y: 6, z: 9 },
  color: '#fff1d6',
  intensity: 2.4,
};
export const RIM_LIGHT: Readonly<ThreeLight> = {
  position: { x: 5, y: -3, z: -8 },
  color: '#9fb4d6',
  intensity: 1.2,
};
export const AMBIENT_INTENSITY = 0.35;

/** Яркость ореолов огней станции и двигателей корабля (цвет — цвет огня). */
export const ATMOSPHERE_OPACITY = 0.22;

/**
 * Атмосфера планеты — ореол вокруг диска: размер (доля радиуса тела), яркость у края диска и
 * степень спада к внешней границе (больше — тоньше ореол).
 */
export const ATMOSPHERE_GLOW = { scale: 1.16, strength: 0.9, power: 1.6 } as const;

/** Свечение атмосферы по краю диска планеты (френель): степень (больше — уже) и яркость. */
export const SURFACE_RIM = { power: 3, strength: 0.6 } as const;

/**
 * Поворот планеты с картой вокруг оси на зерно × золотой угол (радианы): одна карта у разных
 * систем повёрнута к зрителю разной стороной.
 */
export const MAP_SPIN_STEP = 2.399963;

/**
 * Слои над поверхностью (атмосфера, облака) мягкие и полупрозрачные: им хватает доли сегментов
 * поверхности — так облака и кольца укладываются в бюджет треугольников.
 */
export const LAYER_SEGMENT_RATIO = 0.75;

/** Облака: во сколько раз их сфера больше тела и их наибольшая плотность. */
export const CLOUD_SCALE = 1.03;
export const CLOUD_OPACITY = 0.8;

/**
 * Кольца планеты: внутренний и внешний радиус (доли радиуса тела; внешний — внутри орбиты
 * объектов сектора) и наклон (радианы) — кольца видно эллипсом, как и кольцо станции.
 */
export const RING_RADIUS = { inner: 1.3, outer: 1.95 } as const;
export const RING_TILT = { x: 1.2, y: 0.3 } as const;
/**
 * Станция: кольцо (толщина трубы), ступица (доля радиуса кольца), спицы, наклон (радианы) —
 * кольцо видно эллипсом, как в макете.
 */
export const STATION_RING_TUBE = 0.14;
export const STATION_HUB_RATIO = 0.3;
export const STATION_SPOKES = 4;
export const STATION_SPOKE_RADIUS = 0.04;
export const STATION_TILT = { x: 0.9, z: -0.44 } as const;

/**
 * Детали станции: ось через ступицу перпендикулярно кольцу (длина — доля радиуса кольца,
 * толщина), солнечные панели на концах оси (размер и цвет) и модули на кольце у каждой спицы.
 * На слабом пресете деталей нет (`stationDetails`): иначе станция с огнями не укладывается в его
 * бюджет треугольников.
 */
export const STATION_SPINE = { length: 1.5, radius: 0.08 } as const;
export const STATION_PANEL = { width: 1.1, height: 0.36, depth: 0.03, color: '#5b7fb5' } as const;
export const STATION_MODULE = { length: 0.46, size: 0.34 } as const;
/**
 * Огни станции: радиус огня отсека (больше трубы кольца, иначе он внутри неё) и угол первого
 * отсека (радианы, между спицами; следующие — равномерно по кольцу); маяк — мачта наружу от
 * верхней точки кольца, радиус огня; ореол огней — во сколько раз он больше огня.
 */
export const BAY_LIGHT_RADIUS = 0.2;
export const BAY_LIGHT_START_ANGLE = Math.PI / 4;
export const BEACON_MAST_HEIGHT = 0.7;
export const BEACON_RADIUS = 0.14;
export const LIGHT_HALO_SCALE = 2.2;
/**
 * Станция на модели: наибольший размер модели (доля диаметра кольца процедурной станции — так
 * огни и камера остаются на своих местах) и подъём маяка над её верхом.
 */
export const STATION_MODEL_SPAN = 1.5;
/**
 * Модели glTF — реальные аппараты, тяжелее примитивов: свой бюджет треугольников (пресеты с
 * моделями — high и medium) проверяется по файлам реестра.
 */
export const MODEL_TRIANGLE_BUDGET = 8000;

/**
 * Малые тела на орбите (`SceneNode.shape`). Луна — шар с картой реальной луны (`MoonMap`) в
 * светло-сером тоне, тень подсвечена (`emissive`); сегментов — половина пресета, не меньше
 * `minSegments`. Астероид — икосаэдр (подробность `fine` от `fineFromSegments` сегментов пресета,
 * иначе `coarse`), его вершины смещены по направлению суммой `waves` синусоид со случайными осями
 * (сила `bumps`) и сплющены по осям (`squash` — наименьший множитель); грани плоские.
 */
export const MOON_LOOK = {
  color: '#d8d2c8',
  emissive: '#2b2824',
  emissiveIntensity: 0.5,
  roughness: 0.95,
  minSegments: 8,
} as const;
export const ASTEROID_LOOK = {
  color: '#8f8377',
  emissive: '#221d19',
  emissiveIntensity: 0.5,
  roughness: 1,
  bumps: 0.28,
  waves: 4,
  squash: 0.65,
  detail: { fine: 2, coarse: 1, fineFromSegments: 24 },
} as const;

/**
 * Источник сигнала (ECHO на карте галактики): тёмное ядро (доля радиуса объекта) с холодным
 * свечением и кольца волн вокруг — радиусы (доли радиуса объекта) с убывающей яркостью, каждое
 * под своим наклоном; толщина трубы колец.
 */
export const SIGNAL_LOOK = {
  color: '#b7b0ff',
  core: '#1b1830',
  coreRatio: 0.7,
  rings: [
    { radius: 1.2, opacity: 0.85, tilt: { x: 1.2, y: 0.2 } },
    { radius: 1.65, opacity: 0.5, tilt: { x: 0.9, y: -0.5 } },
    { radius: 2.1, opacity: 0.28, tilt: { x: 1.5, y: 0.7 } },
  ],
  tube: 0.018,
} as const;

/** Выделенный объект светится цветом цели палитры с этой силой (как стандартный шар). */
export const TARGET_EMISSIVE_INTENSITY = 0.6;

/**
 * Бюджет треугольников малого тела по пресетам — не больше стандартного шара системы с ореолом.
 * Проверяется тестом `smallBodies.test.ts`.
 */
export const SMALL_BODY_TRIANGLE_BUDGET: Readonly<Record<QualityPreset, number>> = {
  [QualityPreset.HIGH]: 1500,
  [QualityPreset.MEDIUM]: 1000,
  [QualityPreset.LOW]: 400,
};

/** Орбита объектов сектора: точек на окружности и яркость линии. */
export const ORBIT_SEGMENTS = 96;
export const ORBIT_OPACITY = 0.35;

/**
 * Бюджет треугольников центрального тела по пресетам. Проверяется тестом `bodies.test.ts`.
 * Трафик текстур и моделей — `ASSET_TRAFFIC_BUDGET_KIB` (`npm run size:check`).
 */
export const BODY_TRIANGLE_BUDGET: Readonly<Record<QualityPreset, number>> = {
  [QualityPreset.HIGH]: 2500,
  [QualityPreset.MEDIUM]: 1500,
  [QualityPreset.LOW]: 600,
};

/** Сколько разных геометрий/материалов держать в кэше сверх используемых текущей сценой. */
export const RESOURCE_CACHE_LIMIT = 16;

/** Сколько ждать восстановления потерянного WebGL-контекста, прежде чем уйти на 2D. */
export const CONTEXT_RESTORE_TIMEOUT_MS = 3000;

/**
 * Бюджет кадра: цель — 60 FPS (`TARGET_FRAME_MS`). Время кадров копится только во время перелёта
 * (в покое сцена не перерисовывается) и проверяется по его окончании: медиана выше
 * `SLOW_FRAME_MS` (ниже ~45 FPS) при не менее `FRAME_SAMPLE_MIN` замерах — качество снижается
 * на ступень (`QUALITY_ORDER`) до конца жизни вкладки.
 */
export const TARGET_FRAME_MS = 1000 / 60;
export const SLOW_FRAME_MS = 1000 / 45;
export const FRAME_SAMPLE_MIN = 20;
export const QUALITY_ORDER: readonly QualityPreset[] = [
  QualityPreset.HIGH,
  QualityPreset.MEDIUM,
  QualityPreset.LOW,
];
