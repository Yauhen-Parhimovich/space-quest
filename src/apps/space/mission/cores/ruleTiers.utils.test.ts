import { describe, expect, it } from 'vitest';

import { buildRuleTiers, buildRuleTiersCore } from './ruleTiers.utils.ts';

describe('rule tiers core', () => {
  it('stacks five form steps with the second current and the third conditional', () => {
    const { rings } = buildRuleTiers(0);

    expect(rings.map((ring) => ring.cy)).toEqual([70, 140, 210, 280, 350]);
    expect(rings.filter((ring) => ring.current).map((ring) => ring.id)).toEqual(['ring-1']);
    expect(rings.filter((ring) => ring.conditional).map((ring) => ring.id)).toEqual(['ring-2']);
  });

  it('puts five fields on every ring, inside the 300×400 core field', () => {
    const { nodes } = buildRuleTiers(12.5);

    expect(nodes).toHaveLength(25);
    for (const node of nodes) {
      expect(node.x).toBeGreaterThanOrEqual(30);
      expect(node.x).toBeLessThanOrEqual(270);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(400);
    }
  });

  it('turns neighbouring rings in opposite directions', () => {
    const before = buildRuleTiers(0).nodes;
    const after = buildRuleTiers(1).nodes;
    function findAfter(id: string) {
      return after.find((node) => node.id === id);
    }

    // Узел 0 на оси справа: верхнее кольцо уходит вперёд (вниз), второе — назад (вверх).
    expect(before.find((node) => node.id === 'ring-0-0')?.y).toBe(70);
    expect(findAfter('ring-0-0')?.y).toBeGreaterThan(70);
    expect(findAfter('ring-1-0')?.y).toBeLessThan(140);
  });

  it('marks the rule that skips the conditional step and runs pulses around', () => {
    const { threads } = buildRuleTiers(0);

    expect(threads.map((thread) => thread.bypass)).toEqual([false, false, true, false]);
    expect(threads.map((thread) => thread.pulse)).toEqual([0, 0.25, 0.5, 0.75]);
    expect(threads[0]?.path).toMatch(/^M[\d.]+ [\d.]+ C/);
    expect(buildRuleTiers(2).threads[0]?.pulse).toBe(0.7);
  });
});

describe('rule tiers core shapes', () => {
  it('lights the bypass rule on the engineering layer and runs a pulse on every rule', () => {
    const shapes = buildRuleTiersCore(0);

    expect(shapes.filter((shape) => shape.lit !== undefined).map((shape) => shape.id)).toEqual([
      'rule-2',
    ]);
    expect(shapes.filter((shape) => shape.styles.includes('pulse'))).toHaveLength(4);
    expect(shapes.find((shape) => shape.id === 'ring-1')?.styles).toContain('glow');
  });
});
