import type { Sector } from '@modules/content';
import type { ButtonVariant } from '@shared/ui';

import type { SectorMark } from '../scene';

/** Панель выбранного на станции: миссия, раздел Professional, канал, фрагмент или сектор. */
export type SectorPanelView = {
  info: { eyebrow: string; title: string; lead: string; status?: string };
  /** Экран миссии; у раздела и сектора его нет. */
  path?: string;
  /** Главное действие канала RELAY: письмо, Telegram, резюме. */
  action?: { href: string; label: string; icon: string };
  /** Кнопка проигрывания принятого фрагмента ECHO. */
  play?: string;
  professional?: { href: string; label: string; variant: ButtonVariant };
};

/** Подписи метки и чипа ряда и её вид: посещено, «шум» ECHO, маяк. */
export type MarkView = {
  title: string;
  subtitle: string;
  chip: string;
  visited: boolean;
  /** Непринятый фрагмент ECHO — тусклая метка-сигнал. */
  signal: boolean;
  /** Фрагмент на маяке ECHO — точка с расходящимися кольцами. */
  beacon: boolean;
};

/**
 * Содержимое обзора сектора одного типа (миссии, RELAY, ECHO): метки, их подписи и панель
 * выбранного. Экран сектора выбирает тип по ID сектора и только раскладывает результат.
 */
export type SectorView = {
  getMarks: () => SectorMark[];
  /** Заголовок ряда меток со счётчиком. */
  getMarksTitle: () => string;
  /** Метка, выбранная при входе в сектор; нет — первая метка. */
  getInitialMarkId?: () => string | undefined;
  buildMarkView: (mark: SectorMark) => MarkView;
  /** Панель выбранной метки; нет метки или она не этого типа — панель о самом секторе. */
  buildPanel: (current: Sector, mark: SectorMark | undefined) => SectorPanelView | undefined;
};
