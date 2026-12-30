<template>
  <div class="contact-page">
    <header class="contact-page__head">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h1 class="dq-heading-lg">
        {{ labels.title }}
        <span class="contact-page__accent">{{ labels.titleAccent }}</span>
      </h1>
      <p class="dq-lead contact-page__lead">{{ labels.lead }}</p>
    </header>

    <div class="contact-page__channels">
      <contact-channel v-for="channel in channels" :key="channel.headingId" v-bind="channel" />
    </div>

    <section v-if="hasLinks" class="contact-page__links" aria-labelledby="contact-links-title">
      <h2 id="contact-links-title" class="dq-meta">{{ labels.links }}</h2>
      <ul class="contact-page__links-list" role="list">
        <li v-for="link in links" :key="link.href">
          <app-link standalone :href="link.href" :external-label="labels.newTab">{{
            link.label
          }}</app-link>
        </li>
      </ul>
    </section>

    <footer class="contact-page__footer">
      <p class="dq-body-sm contact-page__location">{{ location }}</p>
      <button-link :to="paths.resume" :variant="ButtonVariant.SECONDARY">
        {{ labels.resume }}
      </button-link>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, ContactChannel } from '~/components';
import { useContentBundle, usePageSeo } from '~/composables';
import { findContact, getContactHref, getProfileLinks, getSectionPath, Section } from '~/model';
import { computed } from 'vue';
import type { ContactChannelProps } from '~/components';

import { AppLink, ButtonVariant } from '@shared/ui';

const { t } = useI18n();
const localePath = useLocalePath();
const { data: content } = await useContentBundle();

const labels = computed(() => ({
  eyebrow: t('contact.eyebrow'),
  title: t('contact.title'),
  titleAccent: t('contact.titleAccent'),
  lead: t('contact.lead'),
  resume: t('contact.resume'),
  links: t('contact.links'),
  newTab: t('contact.newTab'),
}));
const paths = computed(() => ({ resume: localePath(getSectionPath(Section.RESUME)) }));
const location = computed(() => content.value?.profile.location ?? '');
const links = computed(() => getProfileLinks(content.value?.profile.contacts ?? []));
const hasLinks = computed(() => links.value.length > 0);

const channels = computed(() => {
  const contacts = content.value?.profile.contacts ?? [];
  const copy = { copiedLabel: t('contact.copied'), copyFailedLabel: t('contact.copyFailed') };
  const result: ContactChannelProps[] = [];
  const email = findContact(contacts, 'email');
  if (email) {
    result.push({
      ...copy,
      headingId: 'contact-email-title',
      eyebrow: t('contact.email.eyebrow'),
      title: t('contact.email.title'),
      value: email.value,
      note: t('contact.email.note'),
      href: getContactHref(email),
      actionLabel: t('contact.email.action'),
      copyLabel: t('contact.email.copy'),
    });
  }
  const telegram = findContact(contacts, 'telegram');
  if (telegram) {
    result.push({
      ...copy,
      headingId: 'contact-telegram-title',
      eyebrow: t('contact.telegram.eyebrow'),
      title: t('contact.telegram.title'),
      value: telegram.value,
      note: t('contact.telegram.note'),
      href: getContactHref(telegram),
      actionLabel: t('contact.telegram.action'),
      newTab: true,
      newTabLabel: t('contact.newTab'),
      copyLabel: t('contact.telegram.copy'),
    });
  }
  return result;
});

usePageSeo(
  () => t('nav.contact'),
  () => t('contact.lead'),
);
</script>

<style scoped src="./index.css" />
