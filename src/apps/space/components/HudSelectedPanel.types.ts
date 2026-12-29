export type HudSelectedPanelProps = {
  eyebrow: string;
  title: string;
  lead: string;
  /** Чип статуса рядом с названием («посещено»). */
  status?: string;
};

export type HudSelectedPanelSlots = {
  /** Действия: закреплены внизу панели и видны всегда. */
  default(): unknown;
  /** Подробности под лидом: прокручиваются вместе с текстом. */
  details?(): unknown;
};
