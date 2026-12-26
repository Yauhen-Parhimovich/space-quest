import type { RenderMode } from '@modules/renderer';

import type { ArchLayer, ArchNodeId, ArchStatus } from './architecture.enums.ts';

/** Узел схемы; связи `dependsOn` сверяются с импортами кода в тесте графа. */
export type ArchNode = {
  id: ArchNodeId;
  layer: ArchLayer;
  status: ArchStatus;
  /** Папки узла от корня репозитория. */
  paths: readonly string[];
  /** Алиасы импорта, через которые узел используют другие. */
  aliases: readonly string[];
  dependsOn: readonly ArchNodeId[];
};

/** Слой со своими узлами в порядке схемы. */
export type ArchLayerGroup = { layer: ArchLayer; nodes: ArchNode[] };

/** Реализация контракта рендерера и её состояние. */
export type RenderModeStatus = { mode: RenderMode; status: ArchStatus };

/** Точка и прямоугольник на поле схемы, в условных пикселях `ARCH_SCHEMA_SIZE`. */
export type SchemaPoint = { x: number; y: number };
export type SchemaBox = SchemaPoint & { width: number; height: number };

/** Связь на схеме: путь SVG от зависимого узла к зависимости; `hot` — касается выбранного. */
export type ArchEdge = { id: string; path: string; hot: boolean };
