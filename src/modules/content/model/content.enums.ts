/**
 * Закрытые наборы значений контентной модели в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`). Каждый enum — и значение (`Locale.RU`), и union-тип (`Locale`);
 * схемы валидируют их через `v.enum(...)`.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Локали, на которых написан публичный контент. RU основная; EN-маршруты есть с первого дня. */
export const Locale = { RU: 'ru', EN: 'en' } as const;
export type Locale = ValueOf<typeof Locale>;

/** Секторы Space (планеты и станция). */
export const SectorId = {
  FORGE: 'forge',
  HELIX: 'helix',
  CHRONOS: 'chronos',
  ASTERION: 'asterion',
  NEXUS: 'nexus',
  RELAY: 'relay',
  ECHO: 'echo',
} as const;
export type SectorId = ValueOf<typeof SectorId>;

/** Направления компетенций из базы знаний (раздел E). */
export const CompetencyAreaId = {
  ARCHITECTURE: 'architecture',
  DOMAIN: 'domain',
  API: 'api',
  LANGUAGES: 'languages',
  FRAMEWORKS: 'frameworks',
  STATE: 'state',
  UI: 'ui',
  BROWSER: 'browser',
  TOOLING: 'tooling',
  MODERNIZATION: 'modernization',
  DX: 'dx',
  LEADERSHIP: 'leadership',
  DELIVERY: 'delivery',
  QUALITY: 'quality',
  BACKEND: 'backend',
  GRAPHICS: 'graphics',
} as const;
export type CompetencyAreaId = ValueOf<typeof CompetencyAreaId>;

/**
 * Честная шкала глубины из базы знаний; никогда не отображается в процентах.
 * - `core` — годы подтверждённой практики.
 * - `working` — практика в конкретных задачах.
 * - `additional` — ограниченное использование.
 * - `growth` — пробел или пока недостаточно подтверждений.
 */
export const CompetencyDepth = {
  CORE: 'core',
  WORKING: 'working',
  ADDITIONAL: 'additional',
  GROWTH: 'growth',
} as const;
export type CompetencyDepth = ValueOf<typeof CompetencyDepth>;

/**
 * - `verified-private` — подтверждено, но не разрешено к публикации.
 * - `approved-public` — подтверждено и разрешено к публикации.
 * - `illustrative` — нейтральная синтетическая демонстрация.
 * - `planned` — запланировано, не реализовано.
 * - `implemented-unverified` — реализация заявлена, реальное использование не проверено.
 */
export const PublicationStatus = {
  VERIFIED_PRIVATE: 'verified-private',
  APPROVED_PUBLIC: 'approved-public',
  ILLUSTRATIVE: 'illustrative',
  PLANNED: 'planned',
  IMPLEMENTED_UNVERIFIED: 'implemented-unverified',
} as const;
export type PublicationStatus = ValueOf<typeof PublicationStatus>;

/**
 * Как подан материал: реальный, интерактивное демо или синтетические данные
 * (бейджи DEMO / SYNTHETIC).
 */
export const DemoKind = { NONE: 'none', DEMO: 'demo', SYNTHETIC: 'synthetic' } as const;
export type DemoKind = ValueOf<typeof DemoKind>;

/** `engineering` — коммерческий кейс (`G-xx`); `independent` — кейс личного проекта (`H-xx`). */
export const CaseKind = { ENGINEERING: 'engineering', INDEPENDENT: 'independent' } as const;
export type CaseKind = ValueOf<typeof CaseKind>;

/** Стадия личного проекта: базовая версия работает, проверка идеи или активная разработка. */
export const ProjectStage = {
  MVP: 'mvp',
  PROTOTYPE: 'prototype',
  IN_PROGRESS: 'in-progress',
} as const;
export type ProjectStage = ValueOf<typeof ProjectStage>;

export const LabTrack = { ENGINEERING: 'engineering', CREATIVE: 'creative' } as const;
export type LabTrack = ValueOf<typeof LabTrack>;

/** Разделы Professional, которым соответствует сектор Space. */
export const ProfessionalSection = {
  HOME: 'home',
  PROJECTS: 'projects',
  EXPERTISE: 'expertise',
  EXPERIENCE: 'experience',
  LAB: 'lab',
  ABOUT: 'about',
  RESUME: 'resume',
  CONTACT: 'contact',
} as const;
export type ProfessionalSection = ValueOf<typeof ProfessionalSection>;

/** `dev` показывает ожидающий контент (с бейджем в UI); `release` его отклоняет. */
export const BuildMode = { DEV: 'dev', RELEASE: 'release' } as const;
export type BuildMode = ValueOf<typeof BuildMode>;
