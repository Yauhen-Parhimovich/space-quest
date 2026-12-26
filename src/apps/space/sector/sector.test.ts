import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { computed, createApp } from 'vue';

import { ButtonVariant } from '@shared/ui';
import { loadContentBundle, Locale, SectorId } from '@modules/content';
import { BackdropSlot, findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';
import type { ContentBundle, Sector } from '@modules/content';

import { spaceContextKey } from '../composables';
import { EchoFragment } from '../journal';
import { findSector, SPACE_TEXTS_RU } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { RelayChannel } from '../relay';
import { SECTOR_BACKDROPS } from '../scene';
import { buildSectorPanel } from './sector.utils.ts';
import { useEchoSector } from './useEchoSector.ts';
import { useMissionSector } from './useMissionSector.ts';
import { useRelaySector } from './useRelaySector.ts';
import type { SpaceContext } from '../model';
import type { SectorView } from './sector.types.ts';

type SectorSetup = { sector: Sector; view: SectorView; context: SpaceContext };

let content: ContentBundle;

function getSector(id: string): Sector {
  const sector = findSector(content, id);
  if (sector === undefined) {
    throw new Error(`No sector ${id}`);
  }
  return sector;
}

/** Тип сектора в контексте приложения, как его вызывает экран сектора. */
function setupSector(id: string): SectorSetup {
  const sector = getSector(id);
  const context = { locale: Locale.RU, content, texts: SPACE_TEXTS_RU, professionalUrl: '/' };
  const backdrop = computed(() => findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[sector.id]));
  const app = createApp({});
  app.provide(spaceContextKey, context);
  const view = app.runWithContext(() => {
    if (id === SectorId.RELAY) {
      return useRelaySector(backdrop);
    }
    if (id === SectorId.ECHO) {
      return useEchoSector(backdrop);
    }
    return useMissionSector(
      computed(() => sector),
      backdrop,
    );
  });
  return { sector, view, context };
}

describe('sector views on the real content', () => {
  beforeEach(async () => {
    setActivePinia(createPinia());
    content = await loadContentBundle(Locale.RU);
  });

  it('lists the missions of a station first and its Professional section last', () => {
    const { sector, view } = setupSector(SectorId.HELIX);
    const missionIds = content.caseStudies
      .filter((item) => item.explore.sectorId === SectorId.HELIX)
      .map((item) => item.id);
    const marks = view.getMarks();

    expect(marks.map((mark) => mark.id)).toEqual([...missionIds, sector.professionalSection]);
    expect(marks.at(-1)?.slot).toBe(BackdropSlot.SECTION);
    expect(view.getMarksTitle()).toBe(`${SPACE_TEXTS_RU.sector.marksTitle} · ${missionIds.length}`);
  });

  it('marks a mission as passed and opens it from the panel', () => {
    const { sector, view } = setupSector(SectorId.HELIX);
    const [mark] = view.getMarks();
    if (mark === undefined) {
      throw new Error('No mission marks');
    }

    expect(view.buildMarkView(mark).visited).toBe(false);
    useProgressStore().recordEvent(ProgressEventType.CASE_INSPECTED, mark.id);
    expect(view.buildMarkView(mark).visited).toBe(true);
    expect(view.buildPanel(sector, mark)?.path).toBe(`/mission/${mark.id}`);
    expect(view.buildPanel(sector, { id: 'unknown', slot: BackdropSlot.MISSION })).toBeUndefined();
  });

  it('opens a RELAY channel with its contact or the resume page', () => {
    const { sector, view } = setupSector(SectorId.RELAY);
    const marks = view.getMarks();
    const resume = marks.find((mark) => mark.id === RelayChannel.RESUME);

    expect(marks.every((mark) => mark.slot === BackdropSlot.CHANNEL)).toBe(true);
    expect(view.buildPanel(sector, resume)?.action?.label).toBe(
      SPACE_TEXTS_RU.sector.relay.channels.resume.action,
    );
    expect(view.getInitialMarkId).toBeUndefined();
  });

  it('shows ECHO fragments as noise until they are found', () => {
    const { sector, view } = setupSector(SectorId.ECHO);
    const [first] = view.getMarks();
    if (first === undefined) {
      throw new Error('No ECHO marks');
    }

    expect(view.buildMarkView(first).signal).toBe(true);
    expect(view.getInitialMarkId?.()).toBeUndefined();
    expect(view.buildPanel(sector, first)?.play).toBeUndefined();

    const progress = useProgressStore();
    progress.recordEvent(ProgressEventType.SECRET_FOUND, EchoFragment.FIRST);
    progress.recordEvent(ProgressEventType.SECRET_FOUND, EchoFragment.SECOND);

    expect(view.buildMarkView(first).signal).toBe(false);
    expect(view.getInitialMarkId?.()).toBe(EchoFragment.SECOND);
    expect(view.buildPanel(sector, first)?.play).toBe(SPACE_TEXTS_RU.echo.play);
    expect(view.getMarksTitle()).toBe(`${SPACE_TEXTS_RU.echo.marksTitle} · 2 / 5`);
  });

  it('links a sector panel to Professional unless the sector is game-only', () => {
    const helix = setupSector(SectorId.HELIX);
    const echo = setupSector(SectorId.ECHO);

    expect(buildSectorPanel(helix.context, helix.sector).professional?.variant).toBe(
      ButtonVariant.PRIMARY,
    );
    expect(buildSectorPanel(echo.context, echo.sector).professional).toBeUndefined();
    expect(buildSectorPanel(echo.context, echo.sector).info.lead).toBe(
      SPACE_TEXTS_RU.sector.gameOnly,
    );
  });
});
