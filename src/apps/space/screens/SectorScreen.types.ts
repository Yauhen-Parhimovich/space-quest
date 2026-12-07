import type { ButtonVariant } from '@shared/ui';

export type SectorScreenProps = { id: string };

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
