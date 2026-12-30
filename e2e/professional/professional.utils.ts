import { CONTENT } from './professional.constants.ts';
import type { CONTENT_EN } from './professional.constants.ts';

type Content = typeof CONTENT | typeof CONTENT_EN;

/** Заголовок страницы: основная часть и акцент выводятся одной строкой через пробел. */
export function getPageTitle(section: { title: string; titleAccent: string }): string {
  return `${section.title} ${section.titleAccent}`;
}

/** Подставляет параметры в сообщение vue-i18n: `{id}` → `params.id`. */
export function formatMessage(message: string, params: Record<string, string | number>): string {
  return message.replaceAll(/\{(\w+)\}/gu, (match, name: string) => String(params[name] ?? match));
}

const russianPlurals = new Intl.PluralRules('ru');

/** Индекс формы так же, как в `i18n.config.ts`: русские `none | one | few | many`, иначе `none | one | other`. */
function getPluralIndex(forms: readonly string[], count: number): number {
  if (count === 0) {
    return 0;
  }
  if (forms.length < 4) {
    return count === 1 ? 1 : 2;
  }
  const category = russianPlurals.select(count);
  if (category === 'one') {
    return 1;
  }
  return category === 'few' ? 2 : 3;
}

/** Плюральное сообщение vue-i18n (`форма | форма | …`) для числа `count`. */
export function formatPlural(message: string, count: number): string {
  const forms = message.split('|').map((form) => form.trim());
  return formatMessage(forms[getPluralIndex(forms, count)] ?? message, { count });
}

function findOrThrow<T>(items: readonly T[], check: (item: T) => boolean, what: string): T {
  const item = items.find(check);
  if (item === undefined) {
    throw new Error(`Content has no ${what}`);
  }
  return item;
}

/** Кодовое имя кейса: в каталоге и малой подписью на странице кейса. */
export function getCaseLabel(slug: string, content: Content = CONTENT): string {
  return findOrThrow(content.caseStudies, (item) => item.slug === slug, `case ${slug}`).label;
}

/** Название кейса на языке локали — заголовок его страницы. */
export function getCaseTitle(slug: string, content: Content = CONTENT): string {
  return findOrThrow(content.caseStudies, (item) => item.slug === slug, `case ${slug}`).title;
}

/** Роль автора и границы вклада в том порядке, в каком их показывает инженерный разбор. */
export function getCaseContribution(slug: string, content: Content = CONTENT): string[] {
  const { engineering } = findOrThrow(
    content.caseStudies,
    (item) => item.slug === slug,
    `case ${slug}`,
  );
  return [engineering.contribution.role, ...engineering.contribution.boundaries];
}

/** Названия шагов схемы кейса по порядку; у кейса без схемы — пусто. */
export function getCaseSchemeSteps(slug: string, content: Content = CONTENT): string[] {
  const { engineering } = findOrThrow(
    content.caseStudies,
    (item) => item.slug === slug,
    `case ${slug}`,
  );
  return 'scheme' in engineering ? engineering.scheme.map(({ name }) => name) : [];
}

export function getLabTitle(slug: string, content: Content = CONTENT): string {
  return findOrThrow(content.labs, (item) => item.slug === slug, `lab ${slug}`).title;
}

export function getAreaLabel(id: string, content: Content = CONTENT): string {
  return findOrThrow(content.competencyAreas, (item) => item.id === id, `area ${id}`).label;
}

export function getCompetencyLabel(id: string, content: Content = CONTENT): string {
  return findOrThrow(content.competencies, (item) => item.id === id, `competency ${id}`).label;
}

export function getOrganization(id: string, content: Content = CONTENT): string {
  return findOrThrow(content.experiences, (item) => item.id === id, `experience ${id}`)
    .organization;
}

/** Организации из опыта в порядке контента — от текущей к ранним. */
export function getOrganizations(content: Content = CONTENT): string[] {
  return content.experiences.map((item) => item.organization);
}

export function getContact(kind: string, content: Content = CONTENT): string {
  return findOrThrow(content.profile.contacts, (item) => item.kind === kind, `contact ${kind}`)
    .value;
}
