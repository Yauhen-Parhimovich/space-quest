/** Закрытые наборы значений киношного перелёта (const-object enum, см. `space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Фазы ролика по раскадровке 10.D9 (прототип `cinematic-flight` v3): старт на карте, вход в вид с
 * корабля, разворот на курс, разгон, торможение и подлёт, прибытие с раскрытием станции. Отлёт на
 * карту (10.S9d) — две свои фазы: станция уменьшается в темноту, карта наплывает сверху.
 */
export const CinematicPhase = {
  DEPART: 'depart',
  HANDOFF: 'handoff',
  TURN: 'turn',
  BOOST: 'boost',
  BRAKE: 'brake',
  ARRIVE: 'arrive',
  LEAVE: 'leave',
  RISE: 'rise',
} as const;
export type CinematicPhase = ValueOf<typeof CinematicPhase>;
