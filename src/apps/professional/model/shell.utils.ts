import { Section } from './shell.enums.ts';

const sections: readonly string[] = Object.values(Section);

function checkSection(value: string): value is Section {
  return sections.includes(value);
}

/** Абсолютный путь раздела без префикса локали. */
export function getSectionPath(section: Section): string {
  return section === Section.HOME ? '/' : `/${section}`;
}

/**
 * Раздел, которому принадлежит маршрут, по его имени без локали (`projects-slug` → `projects`,
 * `index` → `home`). Неизвестные маршруты (404) не относятся ни к одному разделу.
 */
export function getSectionFromRouteName(routeName?: string): Section | undefined {
  if (routeName === undefined) {
    return undefined;
  }
  if (routeName === 'index') {
    return Section.HOME;
  }
  const [head = ''] = routeName.split('-');
  return checkSection(head) ? head : undefined;
}

/** Первая строка значения query маршрута (`?q=a&q=b` → `a`). */
export function getFirstString(value: unknown): string {
  const first: unknown = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' ? first : '';
}
