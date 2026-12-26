import type { RelayChannel } from './relay.enums.ts';

/** Тексты станции RELAY (RU/EN): ряд каналов и панель выбранного канала. */
export type RelayTexts = {
  /** Заголовок ряда меток, к нему добавляется число каналов. */
  marksTitle: string;
  /** Надзаголовок панели канала. */
  eyebrow: string;
  /** Вторая кнопка панели — раздел контактов в Professional. */
  toContacts: string;
  /** Метка и панель канала: название, подпись метки, лид и главное действие. */
  channels: Record<RelayChannel, { title: string; subtitle: string; lead: string; action: string }>;
};
