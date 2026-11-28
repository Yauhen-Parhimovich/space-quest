/**
 * Closed value sets of the content model, as const-object enums (`erasableSyntaxOnly` rules out
 * TypeScript `enum`). Each enum is both a value (`Locale.RU`) and a union type (`Locale`);
 * schemas validate them with `v.enum(...)`.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Locales the public content is authored in. RU is primary; EN routes exist from day one. */
export const Locale = { RU: 'ru', EN: 'en' } as const;
export type Locale = ValueOf<typeof Locale>;

/** Universe sectors (planets and the station). */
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

/** Competency directions from the knowledge base (section E). */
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
 * Honest depth scale from the knowledge base; never rendered as percentages.
 * - `core` — years of confirmed practice.
 * - `working` — practice in specific tasks.
 * - `additional` — limited use.
 * - `growth` — a gap or not enough evidence yet.
 */
export const CompetencyDepth = {
  CORE: 'core',
  WORKING: 'working',
  ADDITIONAL: 'additional',
  GROWTH: 'growth',
} as const;
export type CompetencyDepth = ValueOf<typeof CompetencyDepth>;

/**
 * - `verified-private` — confirmed, but not cleared for publication.
 * - `approved-public` — confirmed and cleared for publication.
 * - `illustrative` — neutral synthetic demonstration.
 * - `planned` — intended, not implemented.
 * - `implemented-unverified` — implementation claimed, real-world use not verified.
 */
export const PublicationStatus = {
  VERIFIED_PRIVATE: 'verified-private',
  APPROVED_PUBLIC: 'approved-public',
  ILLUSTRATIVE: 'illustrative',
  PLANNED: 'planned',
  IMPLEMENTED_UNVERIFIED: 'implemented-unverified',
} as const;
export type PublicationStatus = ValueOf<typeof PublicationStatus>;

/** How the material is presented: real, an interactive demo, or synthetic data (DEMO / SYNTHETIC badges). */
export const DemoKind = { NONE: 'none', DEMO: 'demo', SYNTHETIC: 'synthetic' } as const;
export type DemoKind = ValueOf<typeof DemoKind>;

/** `engineering` — commercial case (`G-xx`); `independent` — personal project case (`H-xx`). */
export const CaseKind = { ENGINEERING: 'engineering', INDEPENDENT: 'independent' } as const;
export type CaseKind = ValueOf<typeof CaseKind>;

export const LabTrack = { ENGINEERING: 'engineering', CREATIVE: 'creative' } as const;
export type LabTrack = ValueOf<typeof LabTrack>;

/** Professional sections a universe sector maps to. */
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

/** `dev` shows pending content (with a badge in the UI); `release` refuses it. */
export const BuildMode = { DEV: 'dev', RELEASE: 'release' } as const;
export type BuildMode = ValueOf<typeof BuildMode>;
