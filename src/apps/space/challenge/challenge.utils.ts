import { createRandom } from '@modules/renderer';
import type { CaseStudy, ContentBundle } from '@modules/content';

import { findPlayableLab } from '../model';
import { ALTERNATIVES_PREFIX, MAX_DISTRACTORS } from './challenge.constants.ts';
import { ChallengeKind } from './challenge.enums.ts';
import type {
  ChallengeDebrief,
  ChallengeLine,
  ChallengeOption,
  ChallengeStep,
  MissionChallenge,
} from './challenge.types.ts';

type OptionDraft = Omit<ChallengeOption, 'id'>;

function buildOption(study: CaseStudy, text: string, correct: boolean): OptionDraft {
  return { text, correct, source: { id: study.id, title: study.title } };
}

/** Альтернативы миссии без вводного слова, с заглавной буквы: заголовок у блока уже есть. */
function getAlternatives(tradeoffs: readonly string[]): string {
  const line = tradeoffs.find((item) => ALTERNATIVES_PREFIX.test(item)) ?? '';
  const text = line.replace(ALTERNATIVES_PREFIX, '');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function buildLines(study: CaseStudy): ChallengeLine[] {
  const lines = study.challenge?.violation?.lines ?? [];
  return lines.map(({ code, note = '', violation = false }, index) => ({
    id: `${index}`,
    number: index + 1,
    code: code.trimEnd(),
    note,
    violation,
  }));
}

function buildDebrief(content: ContentBundle, study: CaseStudy): ChallengeDebrief {
  return {
    decision: study.brief.decision,
    steps: [...(study.challenge?.steps ?? [])],
    violation: buildLines(study).find((line) => line.violation),
    price: study.engineering.tradeoffs[0] ?? '',
    gain: study.brief.outcome,
    alternatives: getAlternatives(study.engineering.tradeoffs),
    labId: study.explore.labIds.find((labId) => findPlayableLab(content, labId) !== undefined),
  };
}

/** Зерно миссии: из одного зерна сессии у каждой миссии свой порядок (хеш FNV-1a). */
function getMissionSeed(seed: number, caseId: string): number {
  return Array.from(`${seed}:${caseId}`).reduce(
    (hash, char) => Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0,
    0x811c9dc5,
  );
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  return items
    .map((item) => ({ item, order: random() }))
    .toSorted((first, second) => first.order - second.order)
    .map(({ item }) => item);
}

/** Близость миссии к текущей: 0 — та же система, 1 — общая компетенция, 2 — остальные. */
function getDistance(current: CaseStudy, other: CaseStudy): number {
  if (other.explore.sectorId === current.explore.sectorId) {
    return 0;
  }
  return other.competencyIds.some((id) => current.competencyIds.includes(id)) ? 1 : 2;
}

/** Компромиссы чужой миссии, которые годятся в неверные варианты; список альтернатив — не цена. */
function getForeignTradeoffs(current: CaseStudy, other: CaseStudy): string[] {
  return other.engineering.tradeoffs.filter(
    (text) => !ALTERNATIVES_PREFIX.test(text) && !current.engineering.tradeoffs.includes(text),
  );
}

function getRivals(content: ContentBundle, current: CaseStudy): CaseStudy[] {
  return content.caseStudies.filter(
    (other) => other.id !== current.id && getForeignTradeoffs(current, other).length > 0,
  );
}

/** Неверные варианты: не больше одного от миссии, сначала из миссий того же домена. */
function pickDistractors(
  content: ContentBundle,
  current: CaseStudy,
  random: () => number,
): OptionDraft[] {
  const rivals = shuffle(getRivals(content, current), random).toSorted(
    (first, second) => getDistance(current, first) - getDistance(current, second),
  );
  const picked: OptionDraft[] = [];
  for (const rival of rivals) {
    const text = shuffle(getForeignTradeoffs(current, rival), random).find(
      (item) => !picked.some((option) => option.text === item),
    );
    if (text !== undefined && picked.length < MAX_DISTRACTORS) {
      picked.push(buildOption(rival, text, false));
    }
  }
  return picked;
}

/** Шаги вперемешку; если зерно дало верный порядок, первый шаг уходит в конец. */
function shuffleSteps(texts: readonly string[], random: () => number): ChallengeStep[] {
  const steps = texts.map((text, position) => ({ id: `${position}`, text, position }));
  const shuffled = shuffle(steps, random);
  return countPlacedSteps(shuffled) === steps.length
    ? moveStep(shuffled, 0, steps.length - 1)
    : shuffled;
}

/** Сколько шагов стоит на своих местах. */
export function countPlacedSteps(steps: readonly ChallengeStep[]): number {
  return steps.filter((step, index) => step.position === index).length;
}

/** Переставляет шаг с места `from` на место `to`, остальные сдвигаются. */
export function moveStep(
  steps: readonly ChallengeStep[],
  from: number,
  to: number,
): ChallengeStep[] {
  const rest = steps.filter((_step, index) => index !== from);
  return [...rest.slice(0, to), ...steps.slice(from, from + 1), ...rest.slice(to)];
}

/**
 * Есть ли у миссии челлендж: нужны шаги, фрагмент с нарушением либо свой компромисс и хотя бы один
 * чужой. От зерна не зависит.
 */
export function checkChallenge(content: ContentBundle, caseId: string): boolean {
  const current = content.caseStudies.find((item) => item.id === caseId);
  if (current?.challenge) {
    return true;
  }
  return (
    current !== undefined &&
    current.engineering.tradeoffs.length > 0 &&
    getRivals(content, current).length > 0
  );
}

/**
 * Челлендж миссии. Есть шаги в контенте — «расставьте шаги», есть фрагмент — «найдите нарушение»,
 * иначе «выберите компромисс»: верный вариант — первый компромисс текущего кейса, неверные —
 * компромиссы других кейсов, сначала того же домена (текст только из контента). Набор и порядок
 * задаёт зерно сессии: в одной сессии челлендж не меняется, а позиция верного ответа случайна.
 */
export function buildChallenge(
  content: ContentBundle,
  caseId: string,
  seed: number,
): MissionChallenge | undefined {
  const current = content.caseStudies.find((item) => item.id === caseId);
  if (current === undefined) {
    return undefined;
  }

  const random = createRandom(getMissionSeed(seed, caseId));
  const debrief = buildDebrief(content, current);
  if (current.challenge?.steps) {
    const steps = shuffleSteps(current.challenge.steps, random);
    return { kind: ChallengeKind.ORDER, caseId, steps, debrief };
  }
  if (current.challenge?.violation) {
    const { question } = current.challenge.violation;
    return { kind: ChallengeKind.VIOLATION, caseId, question, lines: buildLines(current), debrief };
  }

  const correct = current.engineering.tradeoffs[0];
  if (correct === undefined) {
    return undefined;
  }
  const distractors = pickDistractors(content, current, random);
  if (distractors.length === 0) {
    return undefined;
  }

  const drafts = shuffle([...distractors, buildOption(current, correct, true)], random);
  return {
    kind: ChallengeKind.TRADEOFF,
    caseId,
    options: drafts.map(({ text, correct: isCorrect, source }, index) => ({
      id: `${index}`,
      text,
      correct: isCorrect,
      source,
    })),
    debrief,
  };
}

/** Следующая миссия с непройденным челленджем: по порядку контента, после последней — с начала. */
export function findNextChallenge(
  content: ContentBundle,
  caseId: string,
  checkPassed: (caseId: string) => boolean,
): string | undefined {
  const ids: string[] = content.caseStudies.map((study) => study.id);
  const start = ids.indexOf(caseId) + 1;
  return [...ids.slice(start), ...ids.slice(0, start)].find(
    (id) => id !== caseId && !checkPassed(id) && checkChallenge(content, id),
  );
}
