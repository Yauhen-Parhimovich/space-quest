import type { ContentBundle } from '@modules/content';

import { MAX_DISTRACTORS } from './challenge.constants.ts';
import type { ChallengeOption, MissionChallenge } from './challenge.types.ts';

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
  const distractors: string[] = [];
  for (const other of content.caseStudies) {
    const candidate = other.id === caseId ? undefined : other.engineering.tradeoffs[0];
    if (
      candidate !== undefined &&
      !own.has(candidate) &&
      !distractors.includes(candidate) &&
      distractors.length < MAX_DISTRACTORS
    ) {
      distractors.push(candidate);
    }
  }
  if (distractors.length === 0) {
    return undefined;
  }

  const texts = [...distractors];
  texts.splice(getCorrectIndex(caseId, texts.length + 1), 0, correct);
  const options: ChallengeOption[] = texts.map((text, index) => ({
    id: `${index}`,
    text,
    correct: text === correct,
  }));
  return { caseId, options };
}
