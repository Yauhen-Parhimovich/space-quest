import { CameraTransition, SceneKind, SceneNodeKind } from '../model';
import type { CameraRequest, SceneDescriptor } from '../model';

/** Синтетические сцены для тестов и stories: нейтральные подписи, без фактов из контента. */
export function createGalaxyScene(): SceneDescriptor {
  return {
    kind: SceneKind.GALAXY,
    nodes: [
      {
        id: 'alpha',
        kind: SceneNodeKind.SECTOR,
        label: 'Alpha',
        position: { x: 0.1, y: 0.7, z: 0 },
      },
      {
        id: 'beta',
        kind: SceneNodeKind.SECTOR,
        label: 'Beta',
        position: { x: 0.35, y: 0.25, z: 0 },
      },
      {
        id: 'gamma',
        kind: SceneNodeKind.SECTOR,
        label: 'Gamma',
        position: { x: 0.6, y: 0.65, z: 0 },
      },
      {
        id: 'delta',
        kind: SceneNodeKind.STATION,
        label: 'Delta Station',
        position: { x: 0.9, y: 0.3, z: 0 },
      },
    ],
  };
}

export function createSectorScene(): SceneDescriptor {
  return {
    kind: SceneKind.SECTOR,
    focusId: 'beta',
    body: { light: '#e6c799', base: '#9b6537', shadow: '#342014' },
    nodes: [
      {
        id: 'mission-1',
        kind: SceneNodeKind.MISSION,
        label: 'Mission One',
        position: { x: 0.2, y: 0.2, z: 0 },
      },
      {
        id: 'mission-2',
        kind: SceneNodeKind.MISSION,
        label: 'Mission Two',
        position: { x: 0.85, y: 0.35, z: 0 },
      },
      {
        id: 'mission-3',
        kind: SceneNodeKind.MISSION,
        label: 'Mission Three',
        position: { x: 0.3, y: 0.9, z: 0 },
      },
    ],
  };
}

export function createCameraRequest(targetId?: string): CameraRequest {
  return targetId === undefined
    ? { transition: CameraTransition.FLIGHT }
    : { targetId, transition: CameraTransition.FLIGHT };
}
