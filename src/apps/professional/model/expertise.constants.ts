import { Tone } from '@shared/ui/model';
import { CompetencyDepth } from '@modules/content';

/** Уровни глубины в порядке показа: от самого глубокого до зон роста. */
export const COMPETENCY_DEPTHS: readonly CompetencyDepth[] = [
  CompetencyDepth.CORE,
  CompetencyDepth.WORKING,
  CompetencyDepth.ADDITIONAL,
  CompetencyDepth.GROWTH,
];

/** Тон тега для каждой глубины; текст тега всегда называет уровень, цвет — вторичный признак. */
export const COMPETENCY_DEPTH_TONE: Readonly<Record<CompetencyDepth, Tone>> = {
  [CompetencyDepth.CORE]: Tone.ACCENT,
  [CompetencyDepth.WORKING]: Tone.SUCCESS,
  [CompetencyDepth.ADDITIONAL]: Tone.NEUTRAL,
  [CompetencyDepth.GROWTH]: Tone.PLANNED,
};
