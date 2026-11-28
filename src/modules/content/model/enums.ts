/**
 * Closed value sets of the content model, as const-object enums (`erasableSyntaxOnly` rules out
 * TypeScript `enum`). Each enum is both a value (`Locale.Ru`) and a union type (`Locale`);
 * schemas validate them with `v.enum(...)`.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum]

/** Locales the public content is authored in. RU is primary; EN routes exist from day one. */
export const Locale = { Ru: 'ru', En: 'en' } as const
export type Locale = ValueOf<typeof Locale>

/** Universe sectors (planets and the station). */
export const SectorId = {
  Forge: 'forge',
  Helix: 'helix',
  Chronos: 'chronos',
  Asterion: 'asterion',
  Nexus: 'nexus',
  Relay: 'relay',
  Echo: 'echo',
} as const
export type SectorId = ValueOf<typeof SectorId>

/** Competency directions from the knowledge base (section E). */
export const CompetencyAreaId = {
  Architecture: 'architecture',
  Domain: 'domain',
  Api: 'api',
  Languages: 'languages',
  Frameworks: 'frameworks',
  State: 'state',
  Ui: 'ui',
  Browser: 'browser',
  Tooling: 'tooling',
  Modernization: 'modernization',
  Dx: 'dx',
  Leadership: 'leadership',
  Delivery: 'delivery',
  Quality: 'quality',
  Backend: 'backend',
  Graphics: 'graphics',
} as const
export type CompetencyAreaId = ValueOf<typeof CompetencyAreaId>

/**
 * Honest depth scale from the knowledge base; never rendered as percentages.
 * - `core` — years of confirmed practice.
 * - `working` — practice in specific tasks.
 * - `additional` — limited use.
 * - `growth` — a gap or not enough evidence yet.
 */
export const CompetencyDepth = {
  Core: 'core',
  Working: 'working',
  Additional: 'additional',
  Growth: 'growth',
} as const
export type CompetencyDepth = ValueOf<typeof CompetencyDepth>

/**
 * - `verified-private` — confirmed, but not cleared for publication.
 * - `approved-public` — confirmed and cleared for publication.
 * - `illustrative` — neutral synthetic demonstration.
 * - `planned` — intended, not implemented.
 * - `implemented-unverified` — implementation claimed, real-world use not verified.
 */
export const PublicationStatus = {
  VerifiedPrivate: 'verified-private',
  ApprovedPublic: 'approved-public',
  Illustrative: 'illustrative',
  Planned: 'planned',
  ImplementedUnverified: 'implemented-unverified',
} as const
export type PublicationStatus = ValueOf<typeof PublicationStatus>

/** How the material is presented: real, an interactive demo, or synthetic data (DEMO / SYNTHETIC badges). */
export const DemoKind = { None: 'none', Demo: 'demo', Synthetic: 'synthetic' } as const
export type DemoKind = ValueOf<typeof DemoKind>

/** `engineering` — commercial case (`G-xx`); `independent` — personal project case (`H-xx`). */
export const CaseKind = { Engineering: 'engineering', Independent: 'independent' } as const
export type CaseKind = ValueOf<typeof CaseKind>

export const LabTrack = { Engineering: 'engineering', Creative: 'creative' } as const
export type LabTrack = ValueOf<typeof LabTrack>

/** Professional sections a universe sector maps to. */
export const ProfessionalSection = {
  Home: 'home',
  Projects: 'projects',
  Expertise: 'expertise',
  Experience: 'experience',
  Lab: 'lab',
  About: 'about',
  Resume: 'resume',
  Contact: 'contact',
} as const
export type ProfessionalSection = ValueOf<typeof ProfessionalSection>

/** `dev` shows pending content (with a badge in the UI); `release` refuses it. */
export const BuildMode = { Dev: 'dev', Release: 'release' } as const
export type BuildMode = ValueOf<typeof BuildMode>
