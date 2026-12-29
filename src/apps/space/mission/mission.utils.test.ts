import { beforeAll, describe, expect, it } from 'vitest';

import { getPublishedLabs, loadContentBundle, Locale } from '@modules/content';
import { BackdropSlot, findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';
import type { ContentBundle } from '@modules/content';

import { findSector, SPACE_TEXTS_RU } from '../model';
import { findCaseHologram, getHologramFrame } from './hologram';
import { MISSION_LAB_ROOM, MISSION_ROOMS, STUDY_LAYERS } from './mission.constants.ts';
import { MissionLayer } from './mission.enums.ts';
import {
  buildLayerMarks,
  buildMissionLayer,
  buildMissionView,
  getKeyLayer,
  getMissionRoom,
} from './mission.utils.ts';
import type { CoreFrame, MissionRoom } from './mission.types.ts';

const rooms: MissionRoom[] = [
  MISSION_LAB_ROOM,
  ...Object.values(MISSION_ROOMS).filter((room) => room !== undefined),
];

/** Рамка внутри кадра и не вывернута. */
function checkFrame(frame: CoreFrame): boolean {
  return (
    frame.from.u >= 0 &&
    frame.from.v >= 0 &&
    frame.to.u <= 1 &&
    frame.to.v <= 1 &&
    frame.from.u < frame.to.u &&
    frame.from.v < frame.to.v
  );
}

describe('getMissionRoom', () => {
  it('falls back to the shared lab for a case without its own room', () => {
    expect(getMissionRoom('X-99')).toBe(MISSION_LAB_ROOM);
  });

  it('gives a case its own room when it has one', () => {
    for (const [caseId, room] of Object.entries(MISSION_ROOMS)) {
      expect(getMissionRoom(caseId)).toBe(room);
    }
  });
});

describe('mission rooms', () => {
  it.each(rooms)('$backdrop has a backdrop with layer points and a frame inside it', (room) => {
    expect(findBackdrop(SPACE_BACKDROPS, room.backdrop)).toBeDefined();
    expect(checkFrame(room.core)).toBe(true);
    expect(room.glass === undefined || checkFrame(room.glass)).toBe(true);
  });

  it.each(rooms)('$backdrop keeps the core left of the layer panel', (room) => {
    expect(room.core.to.u).toBeLessThanOrEqual(0.66);
  });
});

describe('mission layers', () => {
  const texts = SPACE_TEXTS_RU;

  it('numbers study layers and marks the challenge with a flag', () => {
    const layers = [...STUDY_LAYERS, MissionLayer.CHALLENGE].map((layerId, index) =>
      buildMissionLayer(texts, layerId, index),
    );
    const engineering = texts.mission.layers[MissionLayer.ENGINEERING];
    expect(layers[1]).toEqual({
      id: MissionLayer.ENGINEERING,
      tag: `${texts.mission.layerTag} 2`,
      name: engineering,
      subtitle: engineering,
      chip: `2 · ${engineering}`,
    });
    expect(layers[3]?.chip).toBe(`⚑ ${texts.mission.layers[MissionLayer.CHALLENGE]}`);
    expect(layers[3]?.subtitle).toBe(texts.mission.challengeHint);
  });

  it('selects a layer by keys 1–3, but not in fields or with modifiers', () => {
    expect(getKeyLayer(new KeyboardEvent('keydown', { key: '2' }))).toBe(MissionLayer.ENGINEERING);
    expect(getKeyLayer(new KeyboardEvent('keydown', { key: '4' }))).toBeUndefined();
    expect(getKeyLayer(new KeyboardEvent('keydown', { key: '1', ctrlKey: true }))).toBeUndefined();
    const input = document.createElement('input');
    let fromField: MissionLayer | undefined = MissionLayer.BRIEF;
    input.addEventListener('keydown', (event) => {
      fromField = getKeyLayer(event);
    });
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '3' }));
    expect(fromField).toBeUndefined();
  });
});

describe('mission view on the real content', () => {
  let content: ContentBundle;

  beforeAll(async () => {
    content = await loadContentBundle(Locale.RU);
  });

  it('builds every case with its sector, brief and published labs', () => {
    const context = { locale: Locale.RU, content, texts: SPACE_TEXTS_RU, professionalUrl: '/' };
    const publishedIds = new Set(getPublishedLabs(content.labs).map((lab) => lab.id));
    for (const study of content.caseStudies) {
      const view = buildMissionView(context, study);
      const sector = findSector(content, study.explore.sectorId);
      expect(view.sector.path).toBe(`/sector/${study.explore.sectorId}`);
      expect(view.sector.title).toBe(sector?.name);
      expect(view.header.eyebrow).toContain(study.id);
      expect(view.brief.map((fact) => fact.text)).toEqual([
        study.brief.problem,
        study.brief.decision,
        study.brief.outcome,
      ]);
      expect(view.labs.map((lab) => lab.id)).toEqual(
        study.explore.labIds.filter((id) => publishedIds.has(id)),
      );
      expect(view.claims.every((claim) => claim.status.length > 0)).toBe(true);
    }
  });
});

describe('buildLayerMarks', () => {
  const layers = [...STUDY_LAYERS, MissionLayer.CHALLENGE];
  const backdrop = findBackdrop(SPACE_BACKDROPS, getMissionRoom('G-01').backdrop);

  it('puts the study layers on the hologram nodes and the challenge on its console', () => {
    const hologram = findCaseHologram('G-01');
    const marks = buildLayerMarks(layers, backdrop, hologram);
    const frame = hologram && backdrop ? getHologramFrame(hologram, backdrop.size) : undefined;
    const challenge = backdrop?.points.filter((point) => point.slot === BackdropSlot.LAYER)[3];

    expect(marks.map((mark) => mark.id)).toEqual(layers);
    for (const mark of marks.slice(0, 3)) {
      expect(mark.point?.u).toBeGreaterThan(frame?.from.u ?? 1);
      expect(mark.point?.u).toBeLessThan(frame?.to.u ?? 0);
    }
    expect(marks[0]?.start).toBe(true);
    expect(marks[1]?.start).toBe(false);
    expect(marks[3]?.point).toEqual({ u: challenge?.u, v: challenge?.v });
  });

  it('keeps every mark on the room consoles without a hologram', () => {
    const marks = buildLayerMarks(layers, backdrop);
    const consoles = backdrop?.points.filter((point) => point.slot === BackdropSlot.LAYER) ?? [];

    expect(marks.map((mark) => mark.point)).toEqual(
      consoles.map((point) => ({ u: point.u, v: point.v })),
    );
  });
});
