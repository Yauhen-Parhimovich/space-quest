import { FlightControl } from '../flight';

/** Глифы «Пульта пилота»: тяга, тормоз и поворот носа. */
export const PAD_GLYPHS: Readonly<Record<FlightControl, string>> = {
  [FlightControl.THRUST]: '▲',
  [FlightControl.LEFT]: '◀',
  [FlightControl.RIGHT]: '▶',
  [FlightControl.BRAKE]: '▼',
};

/** Глиф кнопки «Стыковка» в центре пульта. */
export const DOCK_GLYPH = '◎';
