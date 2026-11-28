import { Tone } from '@shared/ui/model';
import { CompetencyDepth } from '@modules/content';

/** Depth levels in display order, from the deepest to the growth areas. */
export const COMPETENCY_DEPTHS: readonly CompetencyDepth[] = [
  CompetencyDepth.CORE,
  CompetencyDepth.WORKING,
  CompetencyDepth.ADDITIONAL,
  CompetencyDepth.GROWTH,
];

/** Tag tone per depth; the tag text always names the level, colour is a secondary cue. */
export const COMPETENCY_DEPTH_TONE: Readonly<Record<CompetencyDepth, Tone>> = {
  [CompetencyDepth.CORE]: Tone.ACCENT,
  [CompetencyDepth.WORKING]: Tone.SUCCESS,
  [CompetencyDepth.ADDITIONAL]: Tone.NEUTRAL,
  [CompetencyDepth.GROWTH]: Tone.PLANNED,
};
