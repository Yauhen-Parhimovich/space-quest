import type { CaseStudy, ContentBundle } from '@modules/content';

import { findPlayableLab } from '../model';
import { ALTERNATIVES_PREFIX, MAX_DISTRACTORS } from './challenge.constants.ts';
import type { ChallengeDebrief, ChallengeOption, MissionChallenge } from './challenge.types.ts';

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

function buildDebrief(content: ContentBundle, study: CaseStudy, price: string): ChallengeDebrief {
  return {
    decision: study.brief.decision,
    price,
    gain: study.brief.outcome,
    alternatives: getAlternatives(study.engineering.tradeoffs),
    labId: study.explore.labIds.find((labId) => findPlayableLab(content, labId) !== undefined),
  };
}

/** Детерминированная позиция верного варианта: одинакова при каждом открытии миссии. */
function getCorrectIndex(caseId: string, count: number): number {
  const sum = Array.from(caseId).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return sum % count;
}

/**
 * Челлендж «выбери компромисс»: верный вариант — первый компромисс текущего кейса, неверные —
 * по одному компромиссу из других кейсов (текст только из контента). Без кейса, компромиссов
 * или чужих вариантов челленджа нет.
 */
export function buildChallenge(
  content: ContentBundle,
  caseId: string,
): MissionChallenge | undefined {
  const current = content.caseStudies.find((item) => item.id === caseId);
  const correct = current?.engineering.tradeoffs[0];
  if (current === undefined || correct === undefined) {
    return undefined;
  }

  const own = new Set(current.engineering.tradeoffs);
  const distractors: OptionDraft[] = [];
  for (const other of content.caseStudies) {
    const candidate = other.id === caseId ? undefined : other.engineering.tradeoffs[0];
    if (
      candidate !== undefined &&
      !own.has(candidate) &&
      !distractors.some((item) => item.text === candidate) &&
      distractors.length < MAX_DISTRACTORS
    ) {
      distractors.push(buildOption(other, candidate, false));
    }
  }
  if (distractors.length === 0) {
    return undefined;
  }

  const drafts = [...distractors];
  drafts.splice(getCorrectIndex(caseId, drafts.length + 1), 0, buildOption(current, correct, true));
  return {
    caseId,
    options: drafts.map(({ text, correct: isCorrect, source }, index) => ({
      id: `${index}`,
      text,
      correct: isCorrect,
      source,
    })),
    debrief: buildDebrief(content, current, correct),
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
    (id) => id !== caseId && !checkPassed(id) && buildChallenge(content, id) !== undefined,
  );
}
