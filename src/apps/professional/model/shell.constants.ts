import { Section } from './shell.enums.ts';

/** Rail entries in display order (design mockup); resume and contact live in the top bar. */
export const RAIL_SECTIONS = [
  { section: Section.HOME, glyph: '⌂' },
  { section: Section.PROJECTS, glyph: '▦' },
  { section: Section.EXPERTISE, glyph: '◈' },
  { section: Section.EXPERIENCE, glyph: '◷' },
  { section: Section.LAB, glyph: '◇' },
  { section: Section.ABOUT, glyph: '◎' },
] as const;
