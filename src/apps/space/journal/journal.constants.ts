import { AchievementId, EchoFragment, ExplorerRank, JournalMetric } from './journal.enums.ts';
import type {
  AchievementRule,
  EchoFragmentRule,
  ProgressWeight,
  RankThreshold,
} from './journal.types.ts';

/** Порог «всё»: метрика выполнена полностью. */
export const ALL = 'all';

/**
 * Порог «хотя бы одно, если есть»: для треков экспериментов, которые в контенте могут быть
 * пустыми (творческий трек пока без лабораторий) — иначе финал ECHO недостижим.
 */
export const ANY = 'any';

/**
 * Вклад направлений в процент исследования (в сумме 100), веса прототипа; ECHO делится на
 * фрагменты, поэтому сюжет даёт плавный прирост (GDD §4).
 */
export const PROGRESS_WEIGHTS: readonly ProgressWeight[] = [
  { metric: JournalMetric.SECTORS, weight: 38 },
  { metric: JournalMetric.CASES, weight: 30 },
  { metric: JournalMetric.EXPERIMENTS, weight: 24 },
  { metric: JournalMetric.ECHO, weight: 8 },
];

/** Наибольший процент без полного прохождения: 100% и пятый ранг только за всё. */
export const INCOMPLETE_PERCENT_CAP = 99;

/** Нижние границы рангов по убыванию: первый подходящий выигрывает (GDD §4). */
export const RANK_THRESHOLDS: readonly RankThreshold[] = [
  { rank: ExplorerRank.FIFTH, from: 100 },
  { rank: ExplorerRank.FOURTH, from: 70 },
  { rank: ExplorerRank.THIRD, from: 42 },
  { rank: ExplorerRank.SECOND, from: 20 },
  { rank: ExplorerRank.FIRST, from: 0 },
];

/** Сколько систем нужно посетить для достижения «Исследователь». */
const EXPLORER_SECTORS = 3;

/** Таблица достижений (GDD §5): порядок строк — порядок в журнале. */
export const ACHIEVEMENT_RULES: readonly AchievementRule[] = [
  {
    id: AchievementId.FIRST_CONTACT,
    requires: [{ metric: JournalMetric.SECTORS, min: 1 }],
    hidden: false,
  },
  {
    id: AchievementId.ENGINEERING_EYE,
    requires: [{ metric: JournalMetric.CASES, min: 1 }],
    hidden: false,
  },
  {
    id: AchievementId.EXPERIMENTER,
    requires: [{ metric: JournalMetric.EXPERIMENTS, min: 1 }],
    hidden: false,
  },
  {
    id: AchievementId.EXPLORER,
    requires: [{ metric: JournalMetric.SECTORS, min: EXPLORER_SECTORS }],
    hidden: false,
  },
  { id: AchievementId.SCANNER, requires: [{ metric: JournalMetric.SCANS, min: 1 }], hidden: false },
  {
    id: AchievementId.ECHO_IN_VOID,
    requires: [{ metric: JournalMetric.ECHO, min: 1 }],
    hidden: true,
  },
  {
    id: AchievementId.CARTOGRAPHER,
    requires: [{ metric: JournalMetric.SECTORS, min: ALL }],
    hidden: false,
  },
  {
    id: AchievementId.ARCHIVIST,
    requires: [{ metric: JournalMetric.CASES, min: ALL }],
    hidden: false,
  },
  {
    id: AchievementId.TRADEOFF,
    requires: [{ metric: JournalMetric.CHALLENGES, min: ALL }],
    hidden: false,
  },
  {
    id: AchievementId.FULL_LAB,
    requires: [
      { metric: JournalMetric.ENGINEERING_EXPERIMENTS, min: ANY },
      { metric: JournalMetric.CREATIVE_EXPERIMENTS, min: ANY },
    ],
    hidden: false,
  },
  { id: AchievementId.PILOT, requires: [{ metric: JournalMetric.FLIGHTS, min: 1 }], hidden: false },
  {
    id: AchievementId.ECHO_COMPLETE,
    requires: [{ metric: JournalMetric.ECHO, min: ALL }],
    hidden: true,
  },
];

/**
 * Фрагменты ECHO, которые выдаются по событиям (GDD §6). Пятый сюда не входит: его выдаёт
 * команда терминала `listen` после четырёх фрагментов.
 */
export const ECHO_FRAGMENT_RULES: readonly EchoFragmentRule[] = [
  { fragment: EchoFragment.FIRST, requires: [{ metric: JournalMetric.DEEP_SPACE_SCANS, min: 1 }] },
  { fragment: EchoFragment.SECOND, requires: [{ metric: JournalMetric.SYSTEMS, min: ALL }] },
  { fragment: EchoFragment.THIRD, requires: [{ metric: JournalMetric.CHALLENGES, min: 1 }] },
  {
    fragment: EchoFragment.FOURTH,
    requires: [
      { metric: JournalMetric.ENGINEERING_EXPERIMENTS, min: ANY },
      { metric: JournalMetric.CREATIVE_EXPERIMENTS, min: ANY },
    ],
  },
];
