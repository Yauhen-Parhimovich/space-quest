import { Section } from './shell.enums.ts';

const sections: readonly string[] = Object.values(Section);

function checkSection(value: string): value is Section {
  return sections.includes(value);
}

/** Absolute path of a section, without the locale prefix. */
export function getSectionPath(section: Section): string {
  return section === Section.HOME ? '/' : `/${section}`;
}

/**
 * Section a route belongs to, from its locale-free route name (`projects-slug` → `projects`,
 * `index` → `home`). Unknown routes (404) belong to no section.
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
