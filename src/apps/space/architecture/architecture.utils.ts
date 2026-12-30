import {
  ARCH_LAYERS,
  ARCH_NODE_POSITIONS,
  ARCH_NODE_SIZE,
  ARCH_NODES,
  ARCH_SCHEMA_SIZE,
} from './architecture.constants.ts';
import type { ArchNodeId } from './architecture.enums.ts';
import type { ArchEdge, ArchLayerGroup, ArchNode, SchemaBox } from './architecture.types.ts';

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

/** Прямоугольник узла на поле схемы. */
export function getNodeBox(id: ArchNodeId): SchemaBox {
  return { ...ARCH_NODE_POSITIONS[id], ...ARCH_NODE_SIZE };
}

/** Положение прямоугольника в долях поля (%), чтобы схема масштабировалась целиком. */
export function toSchemaPercent(
  box: SchemaBox,
): Record<'left' | 'top' | 'width' | 'height', string> {
  const { width, height } = ARCH_SCHEMA_SIZE;
  return {
    left: `${(box.x / width) * 100}%`,
    top: `${(box.y / height) * 100}%`,
    width: `${(box.width / width) * 100}%`,
    height: `${(box.height / height) * 100}%`,
  };
}

/**
 * Путь связи: узлы в одном ряду — прямая между ближними сторонами, в разных — S-кривая
 * от низа верхнего узла к верху нижнего.
 */
function buildEdgePath(from: SchemaBox, to: SchemaBox): string {
  if (from.y === to.y) {
    const isLeft = from.x < to.x;
    const startX = isLeft ? from.x + from.width : from.x;
    const endX = isLeft ? to.x : to.x + to.width;
    const y = from.y + from.height / 2;
    return `M ${startX} ${y} L ${endX} ${y}`;
  }
  const [top, bottom] = from.y < to.y ? [from, to] : [to, from];
  const startX = top.x + top.width / 2;
  const startY = top.y + top.height;
  const endX = bottom.x + bottom.width / 2;
  const endY = bottom.y;
  const midY = (startY + endY) / 2;
  return `M ${startX} ${startY} C ${startX} ${midY} ${endX} ${midY} ${endX} ${endY}`;
}

/** Части пути вместе с «/»: между ними строка может перенестись, внутри части — нет. */
export function splitPath(path: string): string[] {
  return path.match(/[^/]+\/?/g) ?? [];
}

/** Все связи графа для схемы; связи выбранного узла подсвечены. */
export function buildArchEdges(selected: ArchNodeId): ArchEdge[] {
  return ARCH_NODES.flatMap((node) =>
    node.dependsOn.map((dependency) => ({
      id: `${node.id}->${dependency}`,
      path: buildEdgePath(getNodeBox(node.id), getNodeBox(dependency)),
      hot: node.id === selected || dependency === selected,
    })),
  );
}
