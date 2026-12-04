<template>
  <div class="journal-screen">
    <screen-header v-bind="header" />
    <p class="journal-screen__note dq-body-sm">{{ labels.note }}</p>
    <app-card class="journal-screen__summary">
      <p class="dq-eyebrow">{{ labels.rankLabel }}</p>
      <h2 class="dq-heading-md">{{ rankTitle }}</h2>
      <label class="journal-screen__progress dq-body-sm">
        {{ labels.percentLabel }}: {{ percentText }}
        <progress class="journal-screen__bar" max="100" :value="summary.percent" />
      </label>
      <dl class="journal-screen__stats">
        <div v-for="stat in stats" :key="stat.id" class="journal-screen__stat">
          <dt class="dq-body-sm">{{ stat.label }}</dt>
          <dd class="dq-heading-sm">{{ stat.value }}</dd>
        </div>
      </dl>
    </app-card>
    <section class="journal-screen__achievements" aria-labelledby="journal-achievements-title">
      <h2 id="journal-achievements-title" class="dq-heading-md">{{ labels.achievementsTitle }}</h2>
      <ul class="journal-screen__grid">
        <app-card v-for="item in achievements" :key="item.id" tag="li">
          <h3 class="dq-heading-sm">{{ item.title }}</h3>
          <p class="journal-screen__description dq-body-sm">{{ item.description }}</p>
          <p v-if="item.reward" class="journal-screen__reward dq-body-sm">{{ item.reward }}</p>
          <p class="dq-eyebrow">{{ item.state }}</p>
        </app-card>
      </ul>
    </section>
    <fieldset class="journal-screen__paints">
      <legend class="journal-screen__legend dq-heading-md">{{ labels.paints.title }}</legend>
      <p class="journal-screen__description dq-body-sm">{{ labels.paints.lead }}</p>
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
          <span class="dq-body-sm">{{ paint.name }}</span>
          <span class="dq-eyebrow">{{ paint.state }}</span>
        </label>
      </div>
    </fieldset>
    <fieldset class="journal-screen__sound">
      <legend class="journal-screen__legend dq-heading-md">{{ labels.sound.title }}</legend>
      <p class="journal-screen__description dq-body-sm">{{ labels.sound.lead }}</p>
      <label v-for="channel in volumes" :key="channel.id" class="journal-screen__volume">
        <span class="dq-body-sm">{{ channel.label }}</span>
        <input
          class="journal-screen__range"
          type="range"
          min="0"
          max="100"
          step="5"
          :value="channel.value"
          :aria-valuetext="channel.text"
          @input="handleVolumeInput(channel.id, $event)"
        />
        <span class="dq-body-sm" aria-hidden="true">{{ channel.text }}</span>
      </label>
    </fieldset>
    <fieldset class="journal-screen__graphics">
      <legend class="journal-screen__legend dq-heading-md">{{ labels.graphics.title }}</legend>
      <p class="journal-screen__description dq-body-sm">{{ labels.graphics.lead }}</p>
      <div class="journal-screen__paint-list">
        <label v-for="option in renderOptions" :key="option.id" :class="option.classes">
          <input
            class="dq-visually-hidden"
            type="radio"
            name="render-preference"
            :value="option.id"
            :checked="option.selected"
            :disabled="option.locked"
            @change="handleRenderChange(option.id)"
          />
          <span class="dq-body-sm">{{ option.name }}</span>
          <span class="dq-eyebrow">{{ option.hint }}</span>
        </label>
      </div>
      <p class="dq-body-sm" role="status">{{ renderStatus }}</p>
    </fieldset>
    <div class="journal-screen__reset">
      <app-button :variant="ButtonVariant.QUIET" @click="handleReset">
        {{ labels.reset }}
      </app-button>
      <p class="dq-body-sm" role="status">{{ resetStatus }}</p>
    </div>
    <screen-actions :professional-label="labels.professional" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { AppButton, AppCard, ButtonVariant } from '@shared/ui';
import { detectCapabilities, RenderMode, RenderPreference } from '@modules/renderer';

import { SoundChannel, useSoundStore } from '../audio';
import { ScreenActions, ScreenHeader } from '../components';
import { useJournalStats, useSpaceContext } from '../composables';
import { useShipCosmetics } from '../cosmetics';
import { buildJournalSummary } from '../journal';
import { useProgressStore } from '../progress';
import { getRenderSettings, useRenderPreferenceStore } from '../scene';
import type { PaintOption, ShipPaint } from '../cosmetics';
import type { JournalAchievement, MetricCount } from '../journal';

/**
 * Журнал исследователя: ранг, процент исследования и достижения по локальному прогрессу.
 * Скрытые достижения до открытия показываются без названия. Окраска корабля выбирается только из
 * открытых; закрытые подсказывают достижение (скрытое — без названия). Сброс чистит только игровые данные
 * этого браузера.
 */
const { texts } = useSpaceContext();
const progress = useProgressStore();
const journalStats = useJournalStats();
const { paints: paintOptions, selectPaint } = useShipCosmetics();
const sound = useSoundStore();
const render = useRenderPreferenceStore();

const wasReset = ref(false);

const header = computed(() => texts.planned.journal);

const labels = computed(() => ({
  ...texts.journal,
  sound: texts.sound,
  graphics: texts.graphics,
  professional: texts.professional,
}));

const summary = computed(() => buildJournalSummary(journalStats.value));

const rankTitle = computed(() => texts.journal.ranks[summary.value.rank]);

const percentText = computed(() => `${summary.value.percent}%`);

const stats = computed(() => {
  const value = journalStats.value;
  const opened = summary.value.achievements.filter((item) => item.done).length;
  const names = texts.journal.stats;
  return [
    { id: 'sectors', label: names.sectors, value: toRatio(value.sectors) },
    { id: 'cases', label: names.cases, value: toRatio(value.cases) },
    { id: 'experiments', label: names.experiments, value: toRatio(value.experiments) },
    {
      id: 'achievements',
      label: names.achievements,
      value: `${opened}/${summary.value.achievements.length}`,
    },
  ];
});

const achievements = computed(() => summary.value.achievements.map(toAchievementCard));

function toRatio(count: MetricCount): string {
  return `${count.done}/${count.total}`;
}

function toAchievementCard(item: JournalAchievement): {
  id: string;
  title: string;
  description: string;
  reward: string;
  state: string;
} {
  const journal = texts.journal;
  if (item.hidden && !item.done) {
    return { id: item.id, ...journal.hiddenAchievement, reward: '', state: journal.locked };
  }
  const { title, description } = journal.achievements[item.id];
  const reward = journal.rewards[item.id];
  return {
    id: item.id,
    title,
    description,
    reward: reward === undefined ? '' : `${journal.rewardLabel}: ${reward}`,
    state: item.done ? journal.opened : journal.locked,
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
  })),
);

function handleVolumeInput(channel: SoundChannel, event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    sound.setVolume(channel, event.target.valueAsNumber);
  }
}

/** WebGL проверяется один раз: без него 3D и Lite недоступны, экраны всё равно возьмут 2D. */
const webgl = detectCapabilities().webgl;

const renderOptions = computed(() =>
  Object.values(RenderPreference).map((preference) => {
    const locked = !webgl && checkWebglMode(preference);
    const option = texts.graphics.options[preference];
    return {
      id: preference,
      name: option.name,
      hint: locked ? texts.graphics.unavailable : option.hint,
      selected: render.preference === preference,
      locked,
      classes: ['journal-screen__option', { 'journal-screen__option--locked': locked }],
    };
  }),
);

/** Режим, который выберут экраны при открытии, с учётом устройства и упавших режимов. */
const renderStatus = computed(() => {
  const { mode } = getRenderSettings(render.preference);
  return `${texts.graphics.current}: ${texts.graphics.modes[mode]}`;
});

function checkWebglMode(preference: RenderPreference): boolean {
  return preference === RenderMode.FULL || preference === RenderMode.LITE;
}

function handleRenderChange(preference: RenderPreference): void {
  render.select(preference);
}

const resetStatus = computed(() => (wasReset.value ? texts.journal.resetDone : ''));

function handleReset(): void {
  progress.resetProgress();
  wasReset.value = true;
}
</script>

<style scoped src="./JournalScreen.css" />
