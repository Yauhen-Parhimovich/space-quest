import { RenderMode } from '@modules/renderer';

import { ArchLayer, ArchNodeId, ArchStatus } from './architecture.enums.ts';
import type { ArchNode, RenderModeStatus } from './architecture.types.ts';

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
      ArchNodeId.RENDERER_THREE,
      ArchNodeId.UI,
    ],
  },
  {
    id: ArchNodeId.PROGRESS,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    paths: ['src/apps/space/progress'],
    aliases: [],
    dependsOn: [],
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
      ...EXPERIMENT_MODULES.map((name) => `src/modules/${name}`),
    ],
    aliases: [
      '@modules/lab',
      '@modules/lab-demos',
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
    id: ArchNodeId.RENDERER_THREE,
    layer: ArchLayer.MODULE,
    status: ArchStatus.LIVE,
    paths: ['src/modules/renderer-three'],
    aliases: ['@modules/renderer-three'],
    dependsOn: [ArchNodeId.RENDERER, ArchNodeId.UI],
  },
  {
    id: ArchNodeId.UI,
    layer: ArchLayer.SHARED,
    status: ArchStatus.LIVE,
    paths: ['src/shared/ui', 'src/shared/tokens'],
    aliases: ['@shared/ui', '@shared/tokens'],
    dependsOn: [],
  },
];

/** Режимы в приложении: 2D работает; экраны готовы к 3D с откатом на 2D, включение — в 6.2. */
export const RENDER_MODE_STATUSES: readonly RenderModeStatus[] = [
  { mode: RenderMode.FULL, status: ArchStatus.PLANNED },
  { mode: RenderMode.LITE, status: ArchStatus.PLANNED },
  { mode: RenderMode.FLAT, status: ArchStatus.LIVE },
];
