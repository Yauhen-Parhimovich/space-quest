import { FlightDirection } from '../flight';

/** Стрелки «Пульта пилота» по направлениям тяги. */
export const PAD_GLYPHS: Readonly<Record<FlightDirection, string>> = {
  [FlightDirection.UP]: '▲',
  [FlightDirection.LEFT]: '◀',
  [FlightDirection.RIGHT]: '▶',
  [FlightDirection.DOWN]: '▼',
};
