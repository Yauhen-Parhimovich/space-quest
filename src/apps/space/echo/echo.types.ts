import type { EchoFragment } from '../journal';
import type { EchoStage } from './echo.enums.ts';

/** Проверка, найден ли фрагмент; в экранах — запрос к стору прогресса. */
export type FragmentCheck = (fragment: EchoFragment) => boolean;

/** Тексты сектора ECHO (RU/EN): сюжет — короткие фрагменты и финальная глава. */
export type EchoTexts = {
  title: string;
  /** Подпись счётчика: «Фрагменты сигнала 2/5». */
  counter: string;
  /** Подпись фрагмента с номером: «Фрагмент 1». */
  fragment: string;
  /** Строка на месте ещё не найденного фрагмента. */
  noise: string;
  status: Record<EchoStage, string>;
  /** Строки фрагментов, 2–4 на каждый. */
  fragments: Record<EchoFragment, string[]>;
  finalTitle: string;
  final: string[];
};
