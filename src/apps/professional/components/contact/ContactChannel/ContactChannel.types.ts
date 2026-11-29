export type ContactChannelProps = {
  /** Heading id the card is labelled by. */
  headingId: string;
  eyebrow: string;
  title: string;
  /** Address or handle shown in large type and placed on the clipboard. */
  value: string;
  note: string;
  href: string;
  actionLabel: string;
  /** Opens `href` in a new tab; the label then announces it. */
  newTab?: boolean;
  newTabLabel?: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
};
