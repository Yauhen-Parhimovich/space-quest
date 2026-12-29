import { Section } from './shell.enums.ts';

/** Пункты рейла в порядке показа (дизайн-макет); резюме и контакты — в верхней панели. */
export const RAIL_SECTIONS = [
  Section.HOME,
  Section.PROJECTS,
  Section.EXPERTISE,
  Section.EXPERIENCE,
  Section.LAB,
  Section.ABOUT,
] as const;

/** Нижняя панель на телефоне — путь рекрутера (макет 10.D2); остальное — в листе «Ещё». */
export const BAR_SECTIONS = [
  Section.HOME,
  Section.PROJECTS,
  Section.EXPERIENCE,
  Section.RESUME,
] as const;

export const MORE_SECTIONS = [
  Section.EXPERTISE,
  Section.LAB,
  Section.ABOUT,
  Section.CONTACT,
] as const;
