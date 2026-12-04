import { Mesh, MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';

import { QualityPreset } from '@modules/renderer';

import { THREE_QUALITY } from '../model';
import { countTriangles } from './bodies.ts';
import { buildShip } from './ship.ts';

describe('buildShip', () => {
  it('paints the hull and the wings in the ship material', () => {
    const hull = new MeshStandardMaterial({ color: '#d95b43' });
    const ship = buildShip(hull, THREE_QUALITY[QualityPreset.HIGH]);
    const painted = ship.children.filter(
      (child) => child instanceof Mesh && child.material === hull,
    );

    expect(painted).toHaveLength(2);
  });

  it('stays a light object at any quality', () => {
    for (const quality of Object.values(THREE_QUALITY)) {
      expect(countTriangles(buildShip(new MeshStandardMaterial(), quality))).toBeLessThan(300);
    }
  });
});
