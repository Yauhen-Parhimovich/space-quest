import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import { ButtonVariant } from '@shared/ui';
import { ProfessionalSection } from '@modules/content';
import { BackdropSlot } from '@modules/space-assets';
import type { Sector } from '@modules/content';
import type { SpaceBackdrop } from '@modules/space-assets';

import { useSpaceContext } from '../composables';
import { buildProfessionalUrl, getSectionPath } from '../model';
import { checkRelayChannel, findChannelContact, getContactHref, getRelayChannels } from '../relay';
import { buildSlotMarks } from '../scene';
import { buildBaseView, getSectorHref } from './sector.utils.ts';
import type { RelayChannel } from '../relay';
import type { SectorMark } from '../scene';
import type { MarkView, SectorPanelView, SectorView } from './sector.types.ts';

/** Станция связи RELAY: опубликованные каналы связи из профиля и резюме. */
export function useRelaySector(backdrop: ComputedRef<SpaceBackdrop | undefined>): SectorView {
  const context = useSpaceContext();
  const { content, texts, locale, professionalUrl } = context;

  const channels = computed(() => getRelayChannels(content.profile.contacts));

  const marks = computed(() =>
    buildSlotMarks(channels.value, BackdropSlot.CHANNEL, backdrop.value),
  );

  function buildMarkView(mark: SectorMark): MarkView {
    if (!checkRelayChannel(mark.id)) {
      return buildBaseView(mark.id, mark.id, '');
    }
    const channel = texts.sector.relay.channels[mark.id];
    return buildBaseView(channel.title, channel.title, channel.subtitle);
  }

  /**
   * Канал RELAY: адрес из профиля и кнопка, которая его открывает (почта, Telegram); у резюме —
   * страница резюме в Professional. Вторая кнопка — раздел контактов.
   */
  function buildChannelPanel(current: Sector, channel: RelayChannel): SectorPanelView {
    const channelTexts = texts.sector.relay.channels[channel];
    const contact = findChannelContact(content.profile.contacts, channel);
    const resumePath = getSectionPath(ProfessionalSection.RESUME);
    return {
      info: {
        eyebrow: `${texts.sector.relay.eyebrow} / ${channelTexts.title}`,
        title: channelTexts.title,
        lead: contact ? `${contact.value} — ${channelTexts.lead}` : channelTexts.lead,
      },
      action: {
        href: contact
          ? getContactHref(contact)
          : buildProfessionalUrl(professionalUrl, locale, resumePath),
        label: channelTexts.action,
        icon: contact?.kind === 'email' ? '→' : '↗',
      },
      professional: {
        href: getSectorHref(context, current),
        label: texts.sector.relay.toContacts,
        variant: ButtonVariant.QUIET,
      },
    };
  }

  function buildPanel(current: Sector, mark: SectorMark | undefined): SectorPanelView | undefined {
    return mark && checkRelayChannel(mark.id) ? buildChannelPanel(current, mark.id) : undefined;
  }

  return {
    getMarks: () => marks.value,
    getMarksTitle: () => `${texts.sector.relay.marksTitle} · ${channels.value.length}`,
    buildMarkView,
    buildPanel,
  };
}
