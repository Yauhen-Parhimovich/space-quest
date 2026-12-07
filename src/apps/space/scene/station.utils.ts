import { BackdropSlot, getSlotPoints } from '@modules/renderer-three';
import type { SceneStationLights } from '@modules/renderer';
import type { SpaceBackdrop } from '@modules/renderer-three';

import type { StationLightSpot } from './scene.types.ts';

/**
 * Огни наград на станции Asterion (косметика GDD §5) — на свободных точках отсеков, после занятых
 * отсеками: первая свободная (голо-ядро хаба) — маяк, следующие — огни отсеков по порядку.
 * Место маяка закреплено, поэтому огни отсеков не перескакивают, когда маяк загорается.
 */
export function buildStationLightSpots(
  lights: SceneStationLights,
  bayCount: number,
  backdrop?: SpaceBackdrop,
): StationLightSpot[] {
  const free = backdrop ? getSlotPoints(backdrop, BackdropSlot.BAY).slice(bayCount) : [];
  const [beaconPoint, ...bayPoints] = free;
  const bays = lights.bays.flatMap((color, index) => {
    const point = bayPoints[index];
    return point
      ? [{ id: `bay-${index}`, point: { u: point.u, v: point.v }, color, beacon: false }]
      : [];
  });
  if (lights.beacon === undefined || beaconPoint === undefined) {
    return bays;
  }
  const beacon = {
    id: 'beacon',
    point: { u: beaconPoint.u, v: beaconPoint.v },
    color: lights.beacon,
    beacon: true,
  };
  return [beacon, ...bays];
}
