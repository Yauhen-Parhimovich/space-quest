<template>
  <section class="echo-signal" aria-labelledby="echo-signal-title">
    <h2 id="echo-signal-title" class="dq-heading-md">{{ labels.title }}</h2>
    <p class="echo-signal__counter dq-eyebrow">{{ labels.counter }}</p>
    <p class="echo-signal__status dq-body">{{ labels.status }}</p>
    <ol v-if="hasFragments" class="echo-signal__fragments">
      <li v-for="item in fragments" :key="item.id" :class="item.className">
        <p class="dq-eyebrow">{{ item.title }}</p>
        <p v-for="line in item.lines" :key="line" class="echo-signal__line dq-body-sm">
          {{ line }}
        </p>
      </li>
    </ol>
    <div v-if="final" class="echo-signal__final">
      <h3 class="dq-heading-sm">{{ final.title }}</h3>
      <p v-for="line in final.lines" :key="line" class="dq-body">{{ line }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useSpaceContext } from '../composables';
import { EchoStage, getEchoStage, getFoundFragments } from '../echo';
import { EchoFragment } from '../journal';
import { ProgressEventType, useProgressStore } from '../progress';

/**
 * Сигнал в секторе ECHO (GDD §6): до первого фрагмента — только шум и подсказка, потом
 * найденные фрагменты по порядку сюжета, после пятого — финальная глава.
 */
const { texts } = useSpaceContext();
const progress = useProgressStore();

const allFragments = Object.values(EchoFragment);

const found = computed(() =>
  getFoundFragments((fragment) => progress.checkRecorded(ProgressEventType.SECRET_FOUND, fragment)),
);

const stage = computed(() => getEchoStage(found.value.length));

const labels = computed(() => ({
  title: texts.echo.title,
  counter: `${texts.echo.counter} ${found.value.length}/${allFragments.length}`,
  status: texts.echo.status[stage.value],
}));

const hasFragments = computed(() => stage.value !== EchoStage.NOISE);

/** Ненайденный фрагмент остаётся на своём месте шумом, чтобы был виден весь путь. */
const fragments = computed(() =>
  allFragments.map((fragment, index) => {
    const isFound = found.value.includes(fragment);
    return {
      id: fragment,
      title: `${texts.echo.fragment} ${index + 1}`,
      lines: isFound ? texts.echo.fragments[fragment] : [texts.echo.noise],
      className: isFound ? 'echo-signal__fragment' : 'echo-signal__fragment echo-signal__noise',
    };
  }),
);

const final = computed(() =>
  stage.value === EchoStage.DECODED
    ? { title: texts.echo.finalTitle, lines: texts.echo.final }
    : undefined,
);
</script>

<style scoped src="./EchoSignal.css" />
