import { describe, expect, it } from 'vitest';

import { ArchLayer, ArchNodeId } from './architecture.enums.ts';
import {
  buildArchLayers,
  checkLinked,
  getArchNode,
  getDependencies,
  getDependents,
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
    expect(getIds(getDependents(ArchNodeId.RENDERER))).toEqual([
      ArchNodeId.SPACE,
      ArchNodeId.RENDERER_THREE,
    ]);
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
