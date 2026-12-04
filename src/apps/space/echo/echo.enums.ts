/** Закрытые наборы значений сюжета ECHO (const-object enum, см. `../model/space.enums.ts`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Что показывает сектор ECHO: шум, части сигнала, почти собранный сигнал, расшифровку. */
export const EchoStage = {
  NOISE: 'noise',
  PARTIAL: 'partial',
  READY: 'ready',
  DECODED: 'decoded',
} as const;
export type EchoStage = ValueOf<typeof EchoStage>;

/** Ответ на скрытую команду `listen`: сигнал слаб, расшифрован сейчас или уже раньше. */
export const ListenResult = {
  WEAK: 'weak',
  DECODED: 'decoded',
  REPEAT: 'repeat',
} as const;
export type ListenResult = ValueOf<typeof ListenResult>;
