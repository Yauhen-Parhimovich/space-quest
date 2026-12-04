import { onBeforeUnmount, shallowRef } from 'vue';

import { SCAN_COOLDOWN_MS } from './flight.constants.ts';
import { getScanEventId, getScanTarget } from './flight.utils.ts';
import type { ScanTarget, ShipScan, ShipScanOptions } from './flight.types.ts';

/**
 * Сканер свободного полёта (GDD §7): ищет систему рядом с кораблём или глубокий космос у края
 * карты и перезаряжается ~1 с. Находку отдаёт наружу с id события — прогресс пишет экран.
 */
export function useShipScan(options: ShipScanOptions): ShipScan {
  const { position, systems, onFound } = options;

  const reading = shallowRef<ScanTarget | undefined>();
  const charging = shallowRef(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function handleCharged(): void {
    charging.value = false;
    timer = undefined;
  }

  function scan(): void {
    if (charging.value) {
      return;
    }
    charging.value = true;
    timer = setTimeout(handleCharged, SCAN_COOLDOWN_MS);
    const target = getScanTarget(position(), systems());
    reading.value = target;
    const eventId = getScanEventId(target);
    if (eventId !== undefined) {
      onFound(eventId, target);
    }
  }

  onBeforeUnmount(() => {
    clearTimeout(timer);
  });

  return { reading, charging, scan };
}
