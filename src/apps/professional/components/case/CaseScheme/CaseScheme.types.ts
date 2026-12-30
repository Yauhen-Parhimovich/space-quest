import type { CaseSchemeStep } from '@modules/content';

export type CaseSchemeProps = {
  title: string;
  /** Пояснение под схемой: что она обобщённая. */
  note: string;
  steps: CaseSchemeStep[];
};
