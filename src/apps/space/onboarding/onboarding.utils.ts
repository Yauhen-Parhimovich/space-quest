import type { ContentBundle } from '@modules/content';

import { findPlayableLab, getLabPath, getMissionPath } from '../model';
import { ProgressEventType } from '../progress';
import { getSectorPath, STATION_SECTOR_ID } from '../scene';
import { QUICK_ROUTE } from './onboarding.constants.ts';
import type {
  OnboardingTexts,
  RoutePoint,
  RouteStep,
  RouteStepView,
  RouteTrackerView,
} from './onboarding.types.ts';

type StepPlace = Omit<RouteStep, keyof RoutePoint | 'sectorName' | 'code'>;

/** Что стоит за точкой в контенте; `undefined` — такого материала нет или он не опубликован. */
function findStepPlace(
  point: RoutePoint,
  content: ContentBundle,
  texts: OnboardingTexts,
): StepPlace | undefined {
  if (point.type === ProgressEventType.CASE_INSPECTED) {
    const study = content.caseStudies.find((item) => item.id === point.id);
    const { before, after } = texts.steps.mission;
    return (
      study && {
        sectorId: study.explore.sectorId,
        title: `${before}${study.title}${after}`,
        text: study.summary,
        path: getMissionPath(study.id),
      }
    );
  }
  if (point.type === ProgressEventType.LAB_EXPERIMENT) {
    const lab = findPlayableLab(content, point.id);
    return (
      lab && {
        sectorId: STATION_SECTOR_ID,
        title: `${texts.steps.lab} ${lab.title}`,
        text: lab.summary,
        path: getLabPath(lab.id),
      }
    );
  }
  return { sectorId: point.id, ...texts.steps.relay, path: getSectorPath(point.id) };
}

/** Точки маршрута с текстами; точка без материала или без системы на карте выпадает. */
export function buildQuickRoute(
  content: ContentBundle,
  texts: OnboardingTexts,
  route: readonly RoutePoint[] = QUICK_ROUTE,
): RouteStep[] {
  return route.flatMap((point) => {
    const place = findStepPlace(point, content, texts);
    const sector = content.sectors.find((item) => item.id === place?.sectorId);
    if (place === undefined || sector === undefined) {
      return [];
    }
    const code = point.id === sector.id ? sector.name : `${sector.name} · ${point.id}`;
    return [{ ...point, ...place, sectorName: sector.name, code }];
  });
}

/** Состояние точек: следующая — первая непройденная, порядок прохождения не важен. */
export function buildRouteTracker(
  steps: readonly RouteStep[],
  checkDone: (point: RoutePoint) => boolean,
  texts: Pick<OnboardingTexts, 'of'>,
): RouteTrackerView {
  const currentIndex = steps.findIndex((step) => !checkDone(step));
  const views = steps.map((step, index): RouteStepView => ({
    ...step,
    number: index + 1,
    done: checkDone(step),
    current: index === currentIndex,
  }));
  const position = currentIndex === -1 ? steps.length : currentIndex + 1;
  return {
    steps: views,
    current: views[currentIndex],
    count: `${position} ${texts.of} ${steps.length}`,
    fill: steps.length === 0 ? 0 : position / steps.length,
  };
}
