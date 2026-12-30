import type { QualityPreset } from '@modules/renderer';

import type { ShipState } from '../flight';
import type { ChaseSystem } from './chase.types.ts';

export type ShipChaseViewProps = {
  ship: ShipState;
  systems: readonly ChaseSystem[];
  /** Система, к которой летит автопилот: её подпись в кадре — цветом выбора. */
  courseId?: string | undefined;
  quality: QualityPreset;
  /** Живой полёт; без него (2D, reduced motion) — статичный кадр, перерисовка по событиям. */
  animated: boolean;
  /** Окраска корпуса — тон поверх картинки; без неё — заводская. */
  hull?: string | undefined;
  /** След двигателя (награда): длинный шлейф. */
  trail?: boolean;
  /** Момент последнего скана (`performance.now()`): кольцо от корпуса. */
  scanAt?: number | undefined;
  /** Метка корабля в кадре (DQ-01 и курс); без неё метки нет (2D). */
  tag?: { title: string; subtitle: string };
  /** Поле зрения (киношный перелёт): 1 — как в свободном полёте, больше — шире. */
  fieldOfView?: number;
  /** Растяжение звёзд в линии 0…1 (разгон киношного перелёта); без него — 0. */
  stretch?: number;
};
