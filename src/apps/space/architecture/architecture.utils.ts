import { ARCH_LAYERS, ARCH_NODES } from './architecture.constants.ts';
import type { ArchNodeId } from './architecture.enums.ts';
import type { ArchLayerGroup, ArchNode } from './architecture.types.ts';

/** Узел по ID; ID закрыт перечислением, поэтому узел есть всегда, кроме ошибки в константах. */
export function getArchNode(id: ArchNodeId): ArchNode | undefined {
  return ARCH_NODES.find((node) => node.id === id);
}

/** Узлы, от которых зависит выбранный, в порядке схемы. */
export function getDependencies(id: ArchNodeId): ArchNode[] {
  const dependsOn = getArchNode(id)?.dependsOn ?? [];
  return ARCH_NODES.filter((node) => dependsOn.includes(node.id));
}

/** Узлы, которые зависят от выбранного. */
export function getDependents(id: ArchNodeId): ArchNode[] {
  return ARCH_NODES.filter((node) => node.dependsOn.includes(id));
}

/** Связан ли узел с выбранным напрямую — в любую сторону. */
export function checkLinked(selected: ArchNodeId, id: ArchNodeId): boolean {
  return (
    getDependencies(selected).some((node) => node.id === id) ||
    getDependents(selected).some((node) => node.id === id)
  );
}

/** Узлы по слоям сверху вниз; пустые слои не показываются. */
export function buildArchLayers(): ArchLayerGroup[] {
  return ARCH_LAYERS.map((layer) => ({
    layer,
    nodes: ARCH_NODES.filter((node) => node.layer === layer),
  })).filter((group) => group.nodes.length > 0);
}
