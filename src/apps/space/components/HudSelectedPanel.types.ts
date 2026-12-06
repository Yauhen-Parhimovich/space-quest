export type HudSelectedPanelProps = {
  eyebrow: string;
  title: string;
  lead: string;
  /** Чип статуса рядом с названием («посещено»). */
  status?: string;
};

export type HudSelectedPanelSlots = { default(): unknown };
