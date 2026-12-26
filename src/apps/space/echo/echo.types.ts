import type { EchoFragment } from '../journal';
import type { EchoStage } from './echo.enums.ts';

/** Проверка, найден ли фрагмент; в экранах — запрос к стору прогресса. */
export type FragmentCheck = (fragment: EchoFragment) => boolean;

/** Тексты сектора ECHO (RU/EN): сюжет — короткие фрагменты и финальная глава. */
export type EchoTexts = {
  /** Надзаголовок панели фрагмента: «Signal / Фрагмент 2 из 5». */
  eyebrow: string;
  /** Заголовок ряда меток, к нему добавляется счёт «2 / 5». */
  marksTitle: string;
  /** Подпись чипа ряда с номером: «Ф-1». */
  chip: string;
  /** Связка «из» в «Фрагмент 2 из 5». */
  of: string;
  /** Статус принятого фрагмента. */
  received: string;
  /** Подпись и статус ещё не принятого фрагмента. */
  noiseLabel: string;
  /** Пометка фрагмента на маяке станции. */
  beacon: string;
  /** Кавычки вокруг текста фрагмента в панели. */
  quote: { open: string; close: string };
  /** Кнопка панели: проиграть принятый фрагмент ещё раз. */
  play: string;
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
