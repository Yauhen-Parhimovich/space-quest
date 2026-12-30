import { RenderMode } from '@modules/renderer';

import { ArchLayer, ArchNodeId, ArchStatus } from './architecture.enums.ts';
import type { ArchNode, RenderModeStatus, SchemaBox, SchemaPoint } from './architecture.types.ts';

/** Порядок слоёв на схеме. */
export const ARCH_LAYERS: readonly ArchLayer[] = [
  ArchLayer.APP,
  ArchLayer.MODULE,
  ArchLayer.SHARED,
];

/** Узел, выбранный при открытии экрана: сменный рендерер — главная идея схемы. */
export const DEFAULT_ARCH_NODE = ArchNodeId.RENDERER;

/** Модули экспериментов лаборатории: каждый — отдельная песочница. */
const EXPERIMENT_MODULES = [
  'api-adapter',
  'async-race',
  'contract-drift',
  'dynamic-form',
  'framework-agnostic',
  'mapper-roundtrip',
  'matrix-invariants',
  'shader-nebula',
  'url-state',
];

/** Реальные границы репозитория; планируемое помечено `PLANNED`. */
export const ARCH_NODES: readonly ArchNode[] = [
  {
    id: ArchNodeId.PROFESSIONAL,
    layer: ArchLayer.APP,
    status: ArchStatus.LIVE,
    paths: ['src/apps/professional'],
    aliases: [],
    dependsOn: [ArchNodeId.CONTENT, ArchNodeId.LABS, ArchNodeId.UI],
  },
  {
    id: ArchNodeId.SPACE,
    layer: ArchLayer.APP,
    status: ArchStatus.LIVE,
    paths: ['src/apps/space'],
    aliases: [],
    dependsOn: [
      ArchNodeId.PROGRESS,
      ArchNodeId.CONTENT,
      ArchNodeId.LABS,
      ArchNodeId.RENDERER,
      ArchNodeId.SPACE_ASSETS,
      ArchNodeId.UI,
    ],
  },
  {
    id: ArchNodeId.PROGRESS,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    paths: ['src/apps/space/progress'],
    aliases: [],
    dependsOn: [ArchNodeId.UI],
  },
  {
    id: ArchNodeId.CONTENT,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    paths: ['src/modules/content'],
    aliases: ['@modules/content'],
    dependsOn: [],
  },
  {
    id: ArchNodeId.LABS,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    paths: [
      'src/modules/lab',
      'src/modules/lab-demos',
      'src/modules/lab-demo-meta',
      ...EXPERIMENT_MODULES.map((name) => `src/modules/${name}`),
    ],
    aliases: [
      '@modules/lab',
      '@modules/lab-demos',
      '@modules/lab-demo-meta',
      ...EXPERIMENT_MODULES.map((name) => `@modules/${name}`),
    ],
    dependsOn: [ArchNodeId.CONTENT, ArchNodeId.UI],
  },
  {
    id: ArchNodeId.RENDERER,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    paths: ['src/modules/renderer'],
    aliases: ['@modules/renderer'],
    dependsOn: [],
  },
  {
    id: ArchNodeId.SPACE_ASSETS,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    // Живой фон (9.R16) — те же нарисованные кадры, ожившие в шейдере: часть узла ассетов.
    paths: ['src/modules/space-assets', 'src/modules/live-backdrop'],
    aliases: ['@modules/space-assets', '@modules/live-backdrop'],
    dependsOn: [ArchNodeId.UI],
  },
  {
    id: ArchNodeId.UI,
    layer: ArchLayer.SHARED,
    status: ArchStatus.LIVE,
    // Общий слой: UI-кит, токены и безопасное хранилище браузера (10.E5).
    paths: ['src/shared/ui', 'src/shared/tokens', 'src/shared/storage', 'src/shared/webgl'],
    aliases: ['@shared/ui', '@shared/tokens', '@shared/storage', '@shared/webgl'],
    dependsOn: [],
  },
];

/** Режимы сцены в приложении: все три работают — задают качество фонов и движение полёта. */
export const RENDER_MODE_STATUSES: readonly RenderModeStatus[] = [
  { mode: RenderMode.FULL, status: ArchStatus.LIVE },
  { mode: RenderMode.LITE, status: ArchStatus.LIVE },
  { mode: RenderMode.FLAT, status: ArchStatus.LIVE },
];

/** Поле схемы (макет 1:73) в условных пикселях: узлы и связи считаются в нём, экран масштабирует. */
export const ARCH_SCHEMA_SIZE = { width: 840, height: 504 };

/** Размер узла на схеме. */
export const ARCH_NODE_SIZE = { width: 190, height: 84 };

/** Полосы слоёв: верх и высота каждой. */
export const ARCH_SCHEMA_BANDS: Readonly<Record<ArchLayer, SchemaBox>> = {
  [ArchLayer.APP]: { x: 0, y: 0, width: 840, height: 134 },
  [ArchLayer.MODULE]: { x: 0, y: 185, width: 840, height: 134 },
  [ArchLayer.SHARED]: { x: 0, y: 370, width: 840, height: 134 },
};

/**
 * Левый верхний угол узла. Local Progress живёт внутри Space, поэтому стоит в ряду приложений
 * рядом с ним, хотя по слою — модуль. Space и UI Kit — на одной вертикали: их связь идёт
 * в зазоре между Research Labs и Renderer API.
 */
export const ARCH_NODE_POSITIONS: Readonly<Record<ArchNodeId, SchemaPoint>> = {
  [ArchNodeId.PROFESSIONAL]: { x: 40, y: 40 },
  [ArchNodeId.SPACE]: { x: 325, y: 40 },
  [ArchNodeId.PROGRESS]: { x: 610, y: 40 },
  [ArchNodeId.CONTENT]: { x: 20, y: 225 },
  [ArchNodeId.LABS]: { x: 225, y: 225 },
  [ArchNodeId.RENDERER]: { x: 430, y: 225 },
  [ArchNodeId.SPACE_ASSETS]: { x: 635, y: 225 },
  [ArchNodeId.UI]: { x: 325, y: 410 },
};

/** Фрагмент контракта сцены для панели рендерера — поля `SceneDescriptor` из `@modules/renderer`. */
export const SCENE_CONTRACT_SNIPPET: readonly string[] = [
  'type SceneDescriptor = {',
  '  kind: SceneKind;',
  '  focusId?: string;',
  '  body?: SceneBody;',
  '  nodes: readonly SceneNode[];',
  '};',
];
