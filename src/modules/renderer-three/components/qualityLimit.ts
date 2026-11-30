import type { QualityPreset } from '@modules/renderer';

/**
 * Ограничение качества по замерам кадров — в памяти вкладки: каждый экран Space создаёт свою
 * сцену, и без общей памяти каждая начинала бы с медленного пресета заново. Перезагрузка
 * страницы сбрасывает ограничение (железо могло освободиться).
 */
let qualityLimit: QualityPreset | undefined;

export function getQualityLimit(): QualityPreset | undefined {
  return qualityLimit;
}

export function setQualityLimit(preset: QualityPreset | undefined): void {
  qualityLimit = preset;
}
