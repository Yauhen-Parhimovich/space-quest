import { ExplorerRank } from './journal.enums.ts';

/** Вклад каждого направления в процент исследования (в сумме 100), по прототипу макетов. */
export const PROGRESS_WEIGHTS = {
  sectors: 38,
  cases: 30,
  experiments: 24,
  secret: 8,
} as const;

/** Нижние границы рангов по убыванию: первый подходящий выигрывает. */
export const RANK_THRESHOLDS: ReadonlyArray<{ rank: ExplorerRank; from: number }> = [
  { rank: ExplorerRank.ARCHITECT, from: 70 },
  { rank: ExplorerRank.III, from: 42 },
  { rank: ExplorerRank.II, from: 20 },
  { rank: ExplorerRank.I, from: 0 },
];

/** Сколько систем нужно посетить для вехи «Исследователь». */
export const EXPLORER_SECTORS = 3;
