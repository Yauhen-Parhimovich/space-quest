export type ContactChannelProps = {
  /** Id заголовка, которым подписана карточка. */
  headingId: string;
  eyebrow: string;
  title: string;
  /** Адрес или ник: показывается крупно и копируется в буфер обмена. */
  value: string;
  note: string;
  href: string;
  actionLabel: string;
  /** Открывает `href` в новой вкладке; подпись это озвучивает. */
  newTab?: boolean;
  newTabLabel?: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
};
