import {
  LOW_CPU_CORES,
  LOW_DEVICE_MEMORY_GB,
  MEDIUM_QUALITY_MEMORY_GB,
  QualityPreset,
  RenderMode,
  RenderPreference,
} from '../model';
import type { RenderCapabilities, RenderModeRequest } from '../model';

function checkLowEndDevice(capabilities: RenderCapabilities): boolean {
  const { deviceMemoryGb, cpuCores, saveData } = capabilities;
  return (
    saveData ||
    (deviceMemoryGb !== undefined && deviceMemoryGb <= LOW_DEVICE_MEMORY_GB) ||
    (cpuCores !== undefined && cpuCores <= LOW_CPU_CORES)
  );
}

/**
 * Автовыбор: нет WebGL или он программный — 2D (на процессоре даже lite блокирует поток на сотни
 * миллисекунд); слабое устройство или экономия трафика — lite; иначе 3D.
 */
export function getAutoRenderMode(capabilities: RenderCapabilities): RenderMode {
  if (!capabilities.webgl || capabilities.softwareRendering) {
    return RenderMode.FLAT;
  }
  return checkLowEndDevice(capabilities) ? RenderMode.LITE : RenderMode.FULL;
}

/** Цепочка деградации: с каждого режима — на следующий, 2D последний и падать некуда. */
function getDegradedMode(mode: RenderMode): RenderMode {
  if (mode === RenderMode.FULL) {
    return RenderMode.LITE;
  }
  return RenderMode.FLAT;
}

/**
 * Итоговый режим. Ручной выбор пользователя важнее автоматики и без WebGL: сцены рисуются на
 * 2D-холсте и картинками, WebGL им не нужен; отсутствие WebGL учитывает только автовыбор как
 * признак слабого устройства. Упавший режим пропускается по цепочке 3D → lite → 2D; 2D доступен
 * всегда.
 */
export function resolveRenderMode(request: RenderModeRequest): RenderMode {
  const { preference, capabilities, failedModes = [] } = request;
  let mode = preference === RenderPreference.AUTO ? getAutoRenderMode(capabilities) : preference;
  while (mode !== RenderMode.FLAT && failedModes.includes(mode)) {
    mode = getDegradedMode(mode);
  }
  return mode;
}

/** Пресет качества для режима: 3D на устройстве со средней памятью — `medium`. */
export function getQualityPreset(
  mode: RenderMode,
  capabilities: RenderCapabilities,
): QualityPreset {
  if (mode !== RenderMode.FULL) {
    return QualityPreset.LOW;
  }
  const { deviceMemoryGb } = capabilities;
  return deviceMemoryGb !== undefined && deviceMemoryGb <= MEDIUM_QUALITY_MEMORY_GB
    ? QualityPreset.MEDIUM
    : QualityPreset.HIGH;
}
