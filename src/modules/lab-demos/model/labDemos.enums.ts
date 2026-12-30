/** Закрытые наборы значений песочниц (const-object enum, `erasableSyntaxOnly`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Реализованные песочницы; у каждой своя обвязка в `components/`. */
export const LabDemo = {
  API_ADAPTER: 'api-adapter',
  PLAN_FORM: 'plan-form',
  CONTRACT_DRIFT: 'contract-drift',
  ASYNC_RACE: 'async-race',
  MAPPER: 'mapper-round-trip',
  WIDGET: 'framework-agnostic-ui',
  URL_STATE: 'url-state',
  MATRIX: 'matrix-invariants',
  NEBULA: 'shader-nebula',
} as const;
export type LabDemo = ValueOf<typeof LabDemo>;
