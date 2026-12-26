import { ButtonVariant } from '@shared/ui';
import type { Sector } from '@modules/content';

import { buildProfessionalUrl, getProfessionalPath, RouteName } from '../model';
import type { SpaceContext } from '../model';
import type { MarkView, SectorPanelView } from './sector.types.ts';

export function buildBaseView(title: string, chip: string, subtitle: string): MarkView {
  return { title, subtitle, chip, visited: true, signal: false, beacon: false };
}

/** Страница сектора в Professional. */
export function getSectorHref(context: SpaceContext, current: Sector): string {
  const { content, locale, professionalUrl } = context;
  const path = getProfessionalPath({ name: RouteName.SECTOR, id: current.id }, content);
  return buildProfessionalUrl(professionalUrl, locale, path);
}

/** Станция без выбранной метки: панель о самом секторе; игровой сектор — без ссылки в Professional. */
export function buildSectorPanel(context: SpaceContext, current: Sector): SectorPanelView {
  const { texts } = context;
  const isGameOnly = current.professionalSection === undefined;
  return {
    info: {
      eyebrow: `${texts.galaxy.sectorEyebrow} / ${current.topic}`,
      title: current.name,
      lead: isGameOnly ? texts.sector.gameOnly : current.summary,
    },
    ...(isGameOnly
      ? {}
      : {
          professional: {
            href: getSectorHref(context, current),
            label: texts.sector.toProfessional,
            variant: ButtonVariant.PRIMARY,
          },
        }),
  };
}
