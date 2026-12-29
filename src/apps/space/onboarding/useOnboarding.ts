import { computed, shallowRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { ComputedRef } from 'vue';

import { useCinematicStore, useSpaceContext } from '../composables';
import { IntroPart, ProgressEventType, useProgressStore } from '../progress';
import { GALAXY_SYSTEM_QUERY } from '../scene';
import { INTRO_QUERY } from './onboarding.constants.ts';
import { buildQuickRoute, buildRouteTracker } from './onboarding.utils.ts';
import type { RouteStep, RouteTrackerView } from './onboarding.types.ts';

type Onboarding = {
  steps: RouteStep[];
  isIntroOpen: ComputedRef<boolean>;
  isHintShown: ComputedRef<boolean>;
  tracker: ComputedRef<RouteTrackerView | undefined>;
  getNextTag: (sectorId: string) => string | undefined;
  closeIntro: () => void;
  startRoute: () => void;
  finishRoute: () => void;
  dismissHint: () => void;
};

/**
 * Знакомство на карте галактики (10.S1): карточка первого визита, быстрый маршрут и подсказка
 * первого действия. Карточка открывается сама один раз и по ссылке из журнала; после
 * свободного полёта (в адресе — система) не мешает возврату, под роликом отлёта ждёт его конца.
 */
export function useOnboarding(): Onboarding {
  const { content, texts } = useSpaceContext();
  const route = useRoute();
  const router = useRouter();
  const progress = useProgressStore();
  const cinematic = useCinematicStore();

  const steps = buildQuickRoute(content, texts.onboarding);

  const introRequested = shallowRef(
    route.query[INTRO_QUERY] !== undefined ||
      (!checkSeen(IntroPart.CARD) && route.query[GALAXY_SYSTEM_QUERY] === undefined),
  );
  const isIntroOpen = computed(() => introRequested.value && !cinematic.active);

  const tracker = computed(() =>
    progress.quickRoute
      ? buildRouteTracker(
          steps,
          ({ type, id }) => progress.checkRecorded(type, id),
          texts.onboarding,
        )
      : undefined,
  );

  const isHintShown = computed(
    () => checkSeen(IntroPart.CARD) && !checkSeen(IntroPart.HINT) && !introRequested.value,
  );

  function checkSeen(part: IntroPart): boolean {
    return progress.checkRecorded(ProgressEventType.INTRO_SEEN, part);
  }

  /** Отметка следующей системы на карте и в ряду: «Дальше · 1/3». */
  function getNextTag(sectorId: string): string | undefined {
    const current = tracker.value?.current;
    return current?.sectorId === sectorId
      ? `${texts.onboarding.next} · ${current.number}/${steps.length}`
      : undefined;
  }

  function closeIntro(): void {
    introRequested.value = false;
    progress.recordEvent(ProgressEventType.INTRO_SEEN, IntroPart.CARD);
    if (route.query[INTRO_QUERY] !== undefined) {
      void router.replace({ query: {} });
    }
  }

  /** Маршрут сам ведёт к первому действию — подсказка уже не нужна. */
  function startRoute(): void {
    dismissHint();
    progress.toggleQuickRoute(true);
    closeIntro();
  }

  function finishRoute(): void {
    progress.toggleQuickRoute(false);
  }

  function dismissHint(): void {
    progress.recordEvent(ProgressEventType.INTRO_SEEN, IntroPart.HINT);
  }

  return {
    steps,
    isIntroOpen,
    isHintShown,
    tracker,
    getNextTag,
    closeIntro,
    startRoute,
    finishRoute,
    dismissHint,
  };
}
