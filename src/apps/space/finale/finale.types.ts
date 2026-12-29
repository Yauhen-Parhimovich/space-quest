import type { ExplorerRank } from '../journal';
import type { PluralForms } from '../model';

/** Направление компетенций и миссии, которые его показывают. */
export type FinaleSkill = {
  id: string;
  label: string;
  /** Сколько миссий направления посетитель изучил. */
  done: number;
};

/** Заголовок экрана итога: полный итог и промежуточный отличаются словами. */
type FinaleHeader = { eyebrow: string; title: string; lead: string };

/** Тексты итога (RU/EN): экран, вход в него из журнала, тосты о новом ранге. */
export type FinaleTexts = {
  complete: FinaleHeader;
  partial: FinaleHeader;
  statsTitle: string;
  stats: { sectors: string; cases: string; experiments: string; echo: string; time: string };
  /** Время короче минуты. */
  lessThanMinute: string;
  /** Как считается время. */
  timeNote: string;
  skillsTitle: string;
  skillsLead: string;
  missionCount: PluralForms;
  /** Направление, ни одна миссия которого ещё не изучена. */
  skillLocked: string;
  navLabel: string;
  resume: string;
  contact: string;
  explore: string;
  journal: string;
  /** Сброс прогресса в журнале на 100%. */
  restart: string;
  toast: {
    /** Перед названием ранга: «Новый ранг: «Штурман»». */
    rank: string;
    /** Вторая строка промежуточного тоста. */
    next: string;
    completeTitle: string;
    open: string;
    close: string;
  };
};

export type RankToastProps = { rank: ExplorerRank };

export type RankToastEmits = { close: [] };
