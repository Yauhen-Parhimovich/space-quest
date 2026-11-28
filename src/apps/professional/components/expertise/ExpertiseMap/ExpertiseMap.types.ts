import type { CompetencyArea } from '@modules/content';

export type ExpertiseMapProps = {
  areas: readonly CompetencyArea[];
  /** Accessible name of the group. */
  label: string;
  /** Text in the middle of the orbit (decorative). */
  center: string;
};
