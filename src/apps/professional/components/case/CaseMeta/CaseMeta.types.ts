import type { LabEntry } from '~/model';

import type { CaseStudy, Sector } from '@modules/content';

export type CaseMetaProps = {
  item: CaseStudy;
  sector: Sector | undefined;
  /** Работающие песочницы кейса; пусто — демонстрация берётся из `publication.demo`. */
  sandboxes: LabEntry[];
  /** Нет, пока Space не готов. */
  missionUrl: string | undefined;
};

export type CaseMetaLink = { id: string; label: string; to: string };

export type CaseMetaRow = {
  id: string;
  term: string;
  value: string;
  /** Ссылки вместо текста значения (песочницы в строке «Демонстрация»). */
  links: CaseMetaLink[];
  hasLinks: boolean;
};
