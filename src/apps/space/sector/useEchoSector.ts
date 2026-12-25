import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import { BackdropSlot } from '@modules/space-assets';
import type { Sector } from '@modules/content';
import type { SpaceBackdrop } from '@modules/space-assets';

import { useSpaceContext } from '../composables';
import {
  ECHO_FRAGMENTS,
  EchoStage,
  getEchoStage,
  getFoundFragments,
  LISTEN_FRAGMENT,
} from '../echo';
import { ProgressEventType, useProgressStore } from '../progress';
import { buildSlotMarks } from '../scene';
import { buildBaseView } from './sector.utils.ts';
import type { EchoFragment } from '../journal';
import type { SectorMark } from '../scene';
import type { MarkView, SectorPanelView, SectorView } from './sector.types.ts';

function findFragment(markId: string | undefined): EchoFragment | undefined {
  return ECHO_FRAGMENTS.find((fragment) => fragment === markId);
}

/**
 * Сектор ECHO: пять фрагментов сигнала — принятые светятся, остальные — тусклый «шум», фрагмент
 * на маяке пульсирует. При входе выбран последний принятый фрагмент.
 */
export function useEchoSector(backdrop: ComputedRef<SpaceBackdrop | undefined>): SectorView {
  const { texts } = useSpaceContext();
  const progress = useProgressStore();

  const found = computed(() =>
    getFoundFragments((fragment) =>
      progress.checkRecorded(ProgressEventType.SECRET_FOUND, fragment),
    ),
  );

  const echoStage = computed(() => getEchoStage(found.value.length));

  const marks = computed(() =>
    buildSlotMarks(ECHO_FRAGMENTS, BackdropSlot.FRAGMENT, backdrop.value),
  );

  /** Принятый фрагмент — обычная метка, непринятый — тусклый «шум»; последний висит на маяке. */
  function buildFragmentView(fragment: EchoFragment): MarkView {
    const number = ECHO_FRAGMENTS.indexOf(fragment) + 1;
    const isFound = found.value.includes(fragment);
    const isBeacon = fragment === LISTEN_FRAGMENT;
    const state = isFound ? texts.echo.received : texts.echo.noiseLabel;
    return {
      title: `${texts.echo.fragment} ${number}`,
      subtitle: isBeacon ? `${state} · ${texts.echo.beacon}` : state,
      chip: `${texts.echo.chip}${number}`,
      visited: isFound,
      signal: !isFound,
      beacon: isBeacon,
    };
  }

  function buildMarkView(mark: SectorMark): MarkView {
    const fragment = findFragment(mark.id);
    return fragment === undefined
      ? buildBaseView(mark.id, mark.id, '')
      : buildFragmentView(fragment);
  }

  /**
   * Фрагмент ECHO: принятый — его текст и кнопка проигрывания, непринятый — «шум»; ниже — стадия
   * сигнала (подсказка, где искать). Пятый фрагмент после расшифровки несёт финальную главу.
   */
  function buildFragmentPanel(fragment: EchoFragment): SectorPanelView {
    const view = buildFragmentView(fragment);
    const total = ECHO_FRAGMENTS.length;
    const { open, close } = texts.echo.quote;
    const text = view.visited
      ? `${open}${texts.echo.fragments[fragment].join(' ')}${close}`
      : texts.echo.noise;
    const isFinal = fragment === LISTEN_FRAGMENT && echoStage.value === EchoStage.DECODED;
    const tail = isFinal
      ? `${texts.echo.finalTitle}. ${texts.echo.final.join(' ')}`
      : texts.echo.status[echoStage.value];
    return {
      info: {
        eyebrow: `${texts.echo.eyebrow} / ${view.title} ${texts.echo.of} ${total}`,
        title: view.title,
        lead: `${text} ${tail}`,
        status: view.visited
          ? `${texts.echo.received} · ${found.value.length}/${total}`
          : texts.echo.noiseLabel,
      },
      ...(view.visited ? { play: texts.echo.play } : {}),
    };
  }

  function buildPanel(_current: Sector, mark: SectorMark | undefined): SectorPanelView | undefined {
    const fragment = findFragment(mark?.id);
    return fragment === undefined ? undefined : buildFragmentPanel(fragment);
  }

  return {
    getMarks: () => marks.value,
    getMarksTitle: () =>
      `${texts.echo.marksTitle} · ${found.value.length} / ${ECHO_FRAGMENTS.length}`,
    getInitialMarkId: () => found.value.at(-1),
    buildMarkView,
    buildPanel,
  };
}
