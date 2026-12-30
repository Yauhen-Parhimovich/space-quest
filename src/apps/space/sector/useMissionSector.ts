import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import { ButtonVariant } from '@shared/ui';
import { BackdropSlot } from '@modules/space-assets';
import type { CaseStudy, Sector } from '@modules/content';
import type { SpaceBackdrop } from '@modules/space-assets';

import { useSpaceContext } from '../composables';
import { buildProfessionalUrl, getMissionPath, getProfessionalPath, RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { buildSectorMarks } from '../scene';
import { buildBaseView, getSectorHref } from './sector.utils.ts';
import type { SectorMark } from '../scene';
import type { MarkView, SectorPanelView, SectorView } from './sector.types.ts';

type SectionTexts = { title: string; lead: string };

/**
 * Обычная станция: миссии кейсов сектора в порядке кейсов и раздел Professional на своей точке
 * (HELIX, CHRONOS, NEXUS). Миссия отмечается пройденной после разбора кейса.
 */
export function useMissionSector(
  sector: ComputedRef<Sector | undefined>,
  backdrop: ComputedRef<SpaceBackdrop | undefined>,
): SectorView {
  const context = useSpaceContext();
  const { content, texts, locale, professionalUrl } = context;
  const progress = useProgressStore();

  const missions = computed(() =>
    content.caseStudies.filter((item) => item.explore.sectorId === sector.value?.id),
  );

  const marks = computed(() =>
    buildSectorMarks(
      missions.value.map((item) => item.id),
      sector.value?.professionalSection,
      backdrop.value,
    ),
  );

  function findMission(missionId: string): CaseStudy | undefined {
    return missions.value.find((item) => item.id === missionId);
  }

  function checkPassed(missionId: string): boolean {
    return progress.checkRecorded(ProgressEventType.CASE_INSPECTED, missionId);
  }

  function getSectionTexts(section: string): SectionTexts | undefined {
    const sections: Readonly<Record<string, SectionTexts | undefined>> = texts.sector.sections;
    return sections[section];
  }

  function buildMarkView(mark: SectorMark): MarkView {
    if (mark.slot === BackdropSlot.SECTION) {
      const title = getSectionTexts(mark.id)?.title ?? mark.id;
      return buildBaseView(title, title, texts.sector.sectionSubtitle);
    }
    return {
      ...buildBaseView(mark.id, mark.id, findMission(mark.id)?.label ?? ''),
      visited: checkPassed(mark.id),
    };
  }

  function buildSectionPanel(current: Sector, section: string): SectorPanelView {
    return {
      info: {
        eyebrow: `${texts.professional} / ${current.topic}`,
        title: getSectionTexts(section)?.title ?? section,
        lead: getSectionTexts(section)?.lead ?? current.summary,
      },
      professional: {
        href: getSectorHref(context, current),
        label: texts.sector.toProfessional,
        variant: ButtonVariant.PRIMARY,
      },
    };
  }

  function buildMissionPanel(mission: CaseStudy): SectorPanelView {
    const path = getProfessionalPath({ name: RouteName.MISSION, id: mission.id }, content);
    return {
      info: {
        // Кодовое имя проекта — в надзаголовке, как в Professional; заголовок — название на языке
        // локали: в RU-версии миссия не остаётся только с английским именем и кодом.
        eyebrow: `${texts.sector.missionEyebrow} ${mission.id} / ${mission.label}`,
        title: mission.title,
        lead: mission.summary,
        status: checkPassed(mission.id) ? texts.sector.statusPassed : texts.sector.statusNew,
      },
      path: getMissionPath(mission.id),
      professional: {
        href: buildProfessionalUrl(professionalUrl, locale, path),
        label: texts.mission.toProfessional,
        variant: ButtonVariant.QUIET,
      },
    };
  }

  function buildPanel(current: Sector, mark: SectorMark | undefined): SectorPanelView | undefined {
    const mission = mark && findMission(mark.id);
    if (mission) {
      return buildMissionPanel(mission);
    }
    if (mark?.slot === BackdropSlot.SECTION) {
      return buildSectionPanel(current, mark.id);
    }
    return undefined;
  }

  return {
    getMarks: () => marks.value,
    getMarksTitle: () => `${texts.sector.marksTitle} · ${missions.value.length}`,
    buildMarkView,
    buildPanel,
  };
}
