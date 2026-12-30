/** Сколько неверных вариантов (компромиссы других кейсов) добавляется к верному. */
export const MAX_DISTRACTORS = 3;

/** Начало строки компромиссов, которая перечисляет альтернативы (формат контента, RU и EN). */
export const ALTERNATIVES_PREFIX = /^(?:Возможные альтернативы|Possible alternatives) — /;

/** Ключ `sessionStorage` с зерном челленджей: перезагрузка не перемешивает варианты. */
export const CHALLENGE_SEED_KEY = 'dq-space-challenge-seed';

/** Верхняя граница зерна (не включается). */
export const CHALLENGE_SEED_LIMIT = 2 ** 31;
