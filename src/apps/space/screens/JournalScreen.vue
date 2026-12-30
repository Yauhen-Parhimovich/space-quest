<template>
  <div class="journal-screen">
    <screen-header class="journal-screen__heading" v-bind="header" />
    <section :class="rankClasses" aria-labelledby="journal-rank-title">
      <p class="journal-screen__code dq-mono">{{ labels.rankLabel }}</p>
      <h2 id="journal-rank-title" class="journal-screen__rank-title">{{ rankTitle }}</h2>
      <label class="journal-screen__progress">
        <span class="journal-screen__row">
          <span>{{ labels.percentLabel }}</span>
          <span class="dq-mono">{{ percentText }}</span>
        </span>
        <progress class="journal-screen__bar" max="100" :value="summary.percent" />
      </label>
      <dl class="journal-screen__stats">
        <div v-for="stat in stats" :key="stat.id" class="journal-screen__stat">
          <dt>{{ stat.label }}</dt>
          <dd class="dq-mono">{{ stat.value }}</dd>
        </div>
      </dl>
      <h3 class="journal-screen__code dq-mono">{{ labels.ranksTitle }}</h3>
      <ol class="journal-screen__ranks">
        <li
          v-for="step in ranks"
          :key="step.rank"
          :class="step.className"
          :aria-current="step.current"
        >
          <span class="journal-screen__rank-name">{{ step.name }}</span>
          <span class="dq-mono">{{ step.from }}</span>
        </li>
      </ol>
      <p class="journal-screen__note">{{ labels.note }}</p>
      <router-link v-slot="{ href, navigate }" custom :to="FINALE_PATH">
        <app-button class="journal-screen__summary" :href="href" @click="navigate">
          {{ labels.summary }}
        </app-button>
      </router-link>
      <div class="journal-screen__reset">
        <app-button :variant="ButtonVariant.SECONDARY" @click="handleReset">
          {{ labels.reset }}
        </app-button>
        <p class="journal-screen__note" role="status">{{ resetStatus }}</p>
        <router-link v-slot="{ href, navigate }" custom :to="INTRO_PATH">
          <app-button :href="href" :variant="ButtonVariant.QUIET" @click="navigate">
            {{ introLabel }}
          </app-button>
        </router-link>
      </div>
    </section>
    <section class="journal-screen__achievements" aria-labelledby="journal-achievements-title">
      <div class="journal-screen__bar-row">
        <h2 id="journal-achievements-title" class="journal-screen__code dq-mono">
          {{ labels.achievementsTitle }}
        </h2>
        <p class="journal-screen__count dq-mono">{{ openedText }}</p>
      </div>
      <ul class="journal-screen__grid">
        <li v-for="item in achievements" :key="item.id" :class="item.className">
          <h3 class="journal-screen__card-title">{{ item.title }}</h3>
          <p class="journal-screen__description">{{ item.description }}</p>
          <p v-if="item.reward" class="journal-screen__reward">{{ item.reward }}</p>
          <p class="journal-screen__state dq-mono">{{ item.state }}</p>
        </li>
      </ul>
    </section>
    <div class="journal-screen__settings">
      <fieldset class="journal-screen__group journal-screen__paints">
        <legend class="journal-screen__legend dq-mono">{{ labels.paints.title }}</legend>
        <p class="journal-screen__description">{{ labels.paints.lead }}</p>
        <div class="journal-screen__paint-list">
          <label v-for="paint in paints" :key="paint.id" :class="paint.classes">
            <input
              class="dq-visually-hidden"
              type="radio"
              name="ship-paint"
              :value="paint.id"
              :checked="paint.selected"
              :disabled="paint.locked"
              @change="handlePaintChange(paint.id)"
            />
            <span class="journal-screen__swatch" :style="paint.style" aria-hidden="true" />
            <span class="journal-screen__paint-name">{{ paint.name }}</span>
            <span class="dq-visually-hidden">{{ paint.state }}</span>
          </label>
        </div>
      </fieldset>
      <fieldset class="journal-screen__group journal-screen__sound">
        <legend class="journal-screen__legend dq-mono">{{ labels.sound.title }}</legend>
        <p class="journal-screen__description">{{ labels.sound.lead }}</p>
        <label v-for="channel in volumes" :key="channel.id" class="journal-screen__volume">
          <span>{{ channel.label }}</span>
          <span class="dq-mono" aria-hidden="true">{{ channel.text }}</span>
          <input
            class="journal-screen__range"
            type="range"
            min="0"
            max="100"
            step="5"
            :value="channel.value"
            :style="channel.style"
            :aria-valuetext="channel.text"
            @input="handleVolumeInput(channel.id, $event)"
          />
        </label>
      </fieldset>
      <fieldset class="journal-screen__group journal-screen__graphics">
        <legend class="journal-screen__legend dq-mono">{{ labels.graphics.title }}</legend>
        <p class="journal-screen__description">{{ labels.graphics.lead }}</p>
        <div class="journal-screen__options">
          <label v-for="option in renderOptions" :key="option.id" :class="option.classes">
            <input
              class="dq-visually-hidden"
              type="radio"
              name="render-preference"
              :value="option.id"
              :checked="option.selected"
              @change="handleRenderChange(option.id)"
            />
            <span>{{ option.name }}</span>
            <span class="dq-visually-hidden">{{ option.hint }}</span>
          </label>
        </div>
        <p class="journal-screen__status dq-mono" role="status">{{ renderStatus }}</p>
        <label class="journal-screen__option journal-screen__cinematic dq-touch-target">
          <input
            class="dq-visually-hidden"
            type="checkbox"
            :checked="cinematicPreference.enabled"
            @change="handleCinematicChange"
          />
          <span>{{ labels.graphics.cinematic.name }}</span>
          <span class="dq-visually-hidden">{{ labels.graphics.cinematic.hint }}</span>
        </label>
      </fieldset>
    </div>
    <scene-backdrop class="journal-screen__scene" :painted="painted" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { RenderPreference } from '@modules/renderer';
import { VistaBackdrop } from '@modules/space-assets';

import { SoundChannel, useSoundStore } from '../audio';
import { SceneBackdrop, ScreenHeader } from '../components';
import { useJournalStats, useSpaceContext } from '../composables';
import { useShipCosmetics } from '../cosmetics';
import { FINALE_PATH } from '../finale';
import { buildJournalSummary, ExplorerRank, getRankLadder, RankStepState } from '../journal';
import { INTRO_PATH } from '../onboarding';
import { useProgressStore } from '../progress';
import { useCinematicPreferenceStore, useRenderPreferenceStore, useRenderSettings } from '../scene';
import type { PaintOption, ShipPaint } from '../cosmetics';
import type { JournalAchievement, MetricCount, RankStep } from '../journal';

/**
 * Журнал исследователя (макеты 1:69–1:71): планета на туманности в расфокусе фоном; слева на
 * стекле ранг, прогресс, счётчики и лестница рангов со сбросом; справа сетка достижений и панель
 * настроек — окраска корабля, звук, графика и «Киношные перелёты». Скрытые достижения до открытия показываются без
 * названия. Окраска выбирается только из открытых; что откроет закрытую — текст для скринридеров.
 * «Показать знакомство» открывает карту с карточкой первого визита.
 * Кнопка итога ведёт на экран «Что вы увидели»; до 100% он называется «Итог на сейчас».
 * Сброс чистит только игровые данные этого браузера.
 */
const { texts } = useSpaceContext();
const progress = useProgressStore();
const journalStats = useJournalStats();
const { paints: paintOptions, selectPaint } = useShipCosmetics();
const sound = useSoundStore();
const render = useRenderPreferenceStore();
const cinematicPreference = useCinematicPreferenceStore();

const wasReset = ref(false);

const summary = computed(() => buildJournalSummary(journalStats.value));

const isComplete = computed(() => summary.value.rank === ExplorerRank.FIFTH);

/** На 100% ранг — золотой (10.S5). */
const rankClasses = computed(() => [
  'journal-screen__rank',
  { 'journal-screen__rank--complete': isComplete.value },
]);

const header = computed(() => texts.planned.journal);

const labels = computed(() => ({
  ...texts.journal,
  summary: isComplete.value ? texts.finale.complete.title : texts.finale.partial.title,
  reset: isComplete.value ? texts.finale.restart : texts.journal.reset,
  sound: texts.sound,
  graphics: texts.graphics,
}));

const introLabel = computed(() => texts.onboarding.again);

const settings = useRenderSettings();

const painted = computed(() => ({
  backdrop: VistaBackdrop.PLANET,
  quality: settings.value.quality,
  blurred: true,
}));

const rankTitle = computed(() => texts.journal.ranks[summary.value.rank]);

const percentText = computed(() => `${summary.value.percent}%`);

const openedCount = computed(() => summary.value.achievements.filter((item) => item.done).length);

const openedText = computed(() => {
  const { before, between } = texts.journal.openedCount;
  return `${before} ${openedCount.value} ${between} ${summary.value.achievements.length}`;
});

const stats = computed(() => {
  const value = journalStats.value;
  const names = texts.journal.stats;
  return [
    { id: 'sectors', label: names.sectors, value: toRatio(value.sectors) },
    { id: 'cases', label: names.cases, value: toRatio(value.cases) },
    { id: 'experiments', label: names.experiments, value: toRatio(value.experiments) },
    {
      id: 'achievements',
      label: names.achievements,
      value: toRatio({ done: openedCount.value, total: summary.value.achievements.length }),
    },
  ];
});

function toRatio(count: MetricCount): string {
  return `${count.done} / ${count.total}`;
}

const ranks = computed(() => getRankLadder(summary.value.rank).map(toRankRow));

function toRankRow(step: RankStep): {
  rank: string;
  name: string;
  from: string;
  current: 'step' | undefined;
  className: string[];
} {
  const base = 'journal-screen__rank-step';
  return {
    rank: step.rank,
    name: texts.journal.ranks[step.rank],
    from: `${texts.journal.rankFrom} ${step.from}%`,
    current: step.state === RankStepState.CURRENT ? 'step' : undefined,
    className: [base, `${base}--${step.state}`],
  };
}

const achievements = computed(() => summary.value.achievements.map(toAchievementCard));

function toAchievementCard(item: JournalAchievement): {
  id: string;
  title: string;
  description: string;
  reward: string;
  state: string;
  className: string[];
} {
  const journal = texts.journal;
  const base = 'journal-screen__card';
  const className = item.done ? [base, `${base}--open`] : [base];
  if (item.hidden && !item.done) {
    return {
      id: item.id,
      ...journal.hiddenAchievement,
      reward: '',
      state: journal.locked,
      className,
    };
  }
  const { title, description } = journal.achievements[item.id];
  const reward = journal.rewards[item.id];
  return {
    id: item.id,
    title,
    description,
    reward: reward === undefined ? '' : `${journal.rewardLabel}: ${reward}`,
    state: item.done ? journal.opened : journal.locked,
    className,
  };
}

const paints = computed(() => paintOptions.value.map(toPaintChoice));

function getPaintState(option: PaintOption): string {
  const { paints: names, achievements: titles } = texts.journal;
  if (option.unlocked) {
    return option.selected ? names.selected : names.available;
  }
  const rule = summary.value.achievements.find((item) => item.id === option.unlockedBy);
  if (rule === undefined || rule.hidden) {
    return names.lockedHidden;
  }
  return `${names.lockedBy} «${titles[rule.id].title}»`;
}

function toPaintChoice(option: PaintOption): {
  id: ShipPaint;
  name: string;
  state: string;
  selected: boolean;
  locked: boolean;
  style: Record<string, string>;
  classes: Array<string | Record<string, boolean>>;
} {
  return {
    id: option.paint,
    name: texts.journal.paints.names[option.paint],
    state: getPaintState(option),
    selected: option.selected,
    locked: !option.unlocked,
    style: { '--paint-color': option.color },
    classes: ['journal-screen__paint', { 'journal-screen__paint--locked': !option.unlocked }],
  };
}

function handlePaintChange(paint: ShipPaint): void {
  selectPaint(paint);
}

/** Громкость сигналов и эмбиента: настройки звука живут отдельно от прогресса. */
const volumes = computed(() =>
  Object.values(SoundChannel).map((channel) => ({
    id: channel,
    label: texts.sound.channels[channel],
    value: sound[channel],
    text: `${sound[channel]}%`,
    style: { '--range-fill': `${sound[channel]}%` },
  })),
);

function handleVolumeInput(channel: SoundChannel, event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    sound.setVolume(channel, event.target.valueAsNumber);
  }
}

const renderOptions = computed(() =>
  Object.values(RenderPreference).map((preference) => {
    const option = texts.graphics.options[preference];
    return {
      id: preference,
      name: option.name,
      hint: option.hint,
      selected: render.preference === preference,
      classes: ['journal-screen__option', 'dq-touch-target'],
    };
  }),
);

/** Режим, который выберут экраны при открытии, с учётом устройства. */
const renderStatus = computed(
  () => `${texts.graphics.current}: ${texts.graphics.modes[settings.value.mode]}`,
);

function handleRenderChange(preference: RenderPreference): void {
  render.select(preference);
}

/** «Киношные перелёты» (10.S9c): выключены — карта открывает станцию сразу. */
function handleCinematicChange(event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    cinematicPreference.select(event.target.checked);
  }
}

const resetStatus = computed(() => (wasReset.value ? texts.journal.resetDone : ''));

function handleReset(): void {
  progress.resetProgress();
  wasReset.value = true;
}
</script>

<style scoped src="./JournalScreen.css" />
