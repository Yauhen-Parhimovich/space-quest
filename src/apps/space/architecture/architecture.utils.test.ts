import { describe, expect, it } from 'vitest';

import { ARCH_NODES } from './architecture.constants.ts';
import { ArchLayer, ArchNodeId } from './architecture.enums.ts';
import {
  buildArchEdges,
  buildArchLayers,
  checkLinked,
  getArchNode,
  getDependencies,
  getDependents,
  getNodeBox,
  splitPath,
  toSchemaPercent,
} from './architecture.utils.ts';
import type { ArchNode } from './architecture.types.ts';

function getIds(nodes: readonly ArchNode[]): ArchNodeId[] {
  return nodes.map((node) => node.id);
}

describe('architecture graph', () => {
  it('finds every node by its ID', () => {
    for (const id of Object.values(ArchNodeId)) {
      expect(getArchNode(id)?.id).toBe(id);
    }
  });

  it('lists dependencies and dependents of the renderer contract', () => {
    expect(getIds(getDependencies(ArchNodeId.RENDERER))).toEqual([]);
    expect(getIds(getDependents(ArchNodeId.RENDERER))).toEqual([ArchNodeId.SPACE]);
  });

  it('keeps Professional away from the renderer', () => {
    expect(getIds(getDependencies(ArchNodeId.PROFESSIONAL))).not.toContain(ArchNodeId.RENDERER);
    expect(checkLinked(ArchNodeId.RENDERER, ArchNodeId.PROFESSIONAL)).toBe(false);
  });

  it('treats links as undirected', () => {
    expect(checkLinked(ArchNodeId.SPACE, ArchNodeId.CONTENT)).toBe(true);
    expect(checkLinked(ArchNodeId.CONTENT, ArchNodeId.SPACE)).toBe(true);
    expect(checkLinked(ArchNodeId.CONTENT, ArchNodeId.CONTENT)).toBe(false);
  });

  it('orders layers from apps to shared UI', () => {
    const layers = buildArchLayers();
    expect(layers.map((group) => group.layer)).toEqual([
      ArchLayer.APP,
      ArchLayer.MODULE,
      ArchLayer.SHARED,
    ]);
    expect(getIds(layers[0]?.nodes ?? [])).toEqual([ArchNodeId.PROFESSIONAL, ArchNodeId.SPACE]);
  });

  it('only points to nodes of the same or a lower layer', () => {
    const order = buildArchLayers().map((group) => group.layer);
    for (const id of Object.values(ArchNodeId)) {
      const node = getArchNode(id);
      for (const dependency of getDependencies(id)) {
        expect(order.indexOf(dependency.layer)).toBeGreaterThanOrEqual(
          order.indexOf(node?.layer ?? ArchLayer.APP),
        );
      }
    }
  });
});

describe('architecture schema', () => {
  it('keeps every node inside its field and nodes from overlapping', () => {
    const boxes = Object.values(ArchNodeId).map(getNodeBox);
    for (const box of boxes) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(840);
      expect(box.y + box.height).toBeLessThanOrEqual(504);
    }
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        const apart =
          a.x + a.width <= b.x ||
          b.x + b.width <= a.x ||
          a.y + a.height <= b.y ||
          b.y + b.height <= a.y;
        expect(apart).toBe(true);
      }
    }
  });

  it('draws one edge per dependency and lights the selected node edges', () => {
    const edges = buildArchEdges(ArchNodeId.RENDERER);
    expect(edges.length).toBe(ARCH_NODES.reduce((sum, node) => sum + node.dependsOn.length, 0));
    expect(edges.filter((edge) => edge.hot).map((edge) => edge.id)).toEqual(['space->renderer']);
  });

  it('routes same-row edges straight and cross-row edges as curves', () => {
    const edges = buildArchEdges(ArchNodeId.SPACE);
    expect(edges.find((edge) => edge.id === 'labs->content')?.path).toBe('M 225 267 L 210 267');
    expect(edges.find((edge) => edge.id === 'space->ui')?.path).toBe(
      'M 420 124 C 420 267 420 267 420 410',
    );
  });

  it('converts a box into percentages of the field', () => {
    expect(toSchemaPercent({ x: 420, y: 252, width: 84, height: 50.4 })).toEqual({
      left: '50%',
      top: '50%',
      width: '10%',
      height: '10%',
    });
  });
});

describe('splitPath', () => {
  it('keeps the slash with the part before it', () => {
    expect(splitPath('src/modules/renderer')).toEqual(['src/', 'modules/', 'renderer']);
  });

  it('keeps a text without slashes whole', () => {
    expect(splitPath('Vue-приложение')).toEqual(['Vue-приложение']);
  });
});
