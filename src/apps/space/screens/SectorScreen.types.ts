import type { ButtonVariant } from '@shared/ui';

export type SectorScreenProps = { id: string };

/** Панель выбранного на станции: миссия, раздел Professional или сам сектор. */
export type SectorPanelView = {
  info: { eyebrow: string; title: string; lead: string; status?: string };
  /** Экран миссии; у раздела и сектора его нет. */
  path?: string;
  professional?: { href: string; label: string; variant: ButtonVariant };
};
