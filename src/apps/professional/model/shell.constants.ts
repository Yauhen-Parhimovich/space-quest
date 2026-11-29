import { Section } from './shell.enums.ts';

/** Пункты рейла в порядке показа (дизайн-макет); резюме и контакты — в верхней панели. */
export const RAIL_SECTIONS = [
  { section: Section.HOME, glyph: '⌂' },
  { section: Section.PROJECTS, glyph: '▦' },
  { section: Section.EXPERTISE, glyph: '◈' },
  { section: Section.EXPERIENCE, glyph: '◷' },
  { section: Section.LAB, glyph: '◇' },
  { section: Section.ABOUT, glyph: '◎' },
] as const;
