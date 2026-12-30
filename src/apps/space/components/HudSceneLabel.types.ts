export type HudSceneLabelProps = {
  title: string;
  subtitle: string;
  /** Отметка следующей точки маршрута («Дальше · 1/3») над именем. */
  tag?: string | undefined;
  /** Выбранная метка — оранжевая рамка и полоса. */
  selected?: boolean;
  /** Метка-сигнал (ECHO): пунктирная рамка, приглушённая полоса. */
  signal?: boolean;
};

export type HudSceneLabelEmits = { select: [] };
