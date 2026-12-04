import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import type { SceneStationLights } from '@modules/renderer';

import { useJournalStats } from '../composables';
import { buildJournalSummary } from '../journal';
import { useProgressStore } from '../progress';
import { buildPaintOptions, buildShipLook, buildStationLights } from './cosmetics.utils.ts';
import type { ShipPaint } from './cosmetics.enums.ts';
import type { PaintOption, ShipLook } from './cosmetics.types.ts';

/**
 * Косметические награды (GDD §5) из текущего прогресса: окраски для журнала, вид корабля для
 * `/ship`, огни станции для сцены ASTERION. Ничего не открывает контент.
 */
export function useShipCosmetics(): {
  paints: ComputedRef<PaintOption[]>;
  shipLook: ComputedRef<ShipLook>;
  stationLights: ComputedRef<SceneStationLights>;
  selectPaint: (paint: ShipPaint) => void;
} {
  const progress = useProgressStore();
  const journalStats = useJournalStats();

  const achievements = computed(() => buildJournalSummary(journalStats.value).achievements);

  const paints = computed(() => buildPaintOptions(progress.shipPaint, achievements.value));

  const shipLook = computed(() => buildShipLook(progress.shipPaint, achievements.value));

  const stationLights = computed(() => buildStationLights(journalStats.value, achievements.value));

  function selectPaint(paint: ShipPaint): void {
    progress.selectShipPaint(paint);
  }

  return { paints, shipLook, stationLights, selectPaint };
}
