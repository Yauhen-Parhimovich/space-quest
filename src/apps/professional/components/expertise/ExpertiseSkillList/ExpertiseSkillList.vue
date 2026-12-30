<template>
  <ul class="expertise-skills" role="list">
    <li v-for="skill in skills" :key="skill.competency.id" class="expertise-skills__item">
      <div class="expertise-skills__head">
        <span class="expertise-skills__label">{{ skill.competency.label }}</span>
        <app-tag :tone="getDepthTone(skill)">{{ getDepthLabel(skill) }}</app-tag>
      </div>
      <p class="expertise-skills__summary dq-body-sm">{{ skill.competency.summary }}</p>
      <ul v-if="checkCasesShown(skill)" class="expertise-skills__cases" role="list">
        <li v-for="item in skill.cases" :key="item.id">
          <text-link standalone :to="getCaseTo(item)">{{ item.label }}</text-link>
        </li>
      </ul>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';
import { COMPETENCY_DEPTH_TONE, getCasePath } from '~/model';
import type { ExpertiseSkill } from '~/model';

import { AppTag } from '@shared/ui';
import type { CaseStudy } from '@modules/content';
import type { Tone } from '@shared/ui';

import type { ExpertiseSkillListProps } from './ExpertiseSkillList.types.ts';

/** Навыки с честной меткой глубины; при желании каждый навык перечисляет подтверждающие кейсы. */
const { skills, withCases = false } = defineProps<ExpertiseSkillListProps>();

const { t } = useI18n();
const localePath = useLocalePath();

function getDepthTone({ competency }: ExpertiseSkill): Tone {
  return COMPETENCY_DEPTH_TONE[competency.depth];
}

function getDepthLabel({ competency }: ExpertiseSkill): string {
  return t(`expertise.depth.level.${competency.depth}`);
}

function checkCasesShown({ cases }: ExpertiseSkill): boolean {
  return withCases && cases.length > 0;
}

function getCaseTo({ slug }: CaseStudy): string {
  return localePath(getCasePath(slug));
}
</script>

<style scoped src="./ExpertiseSkillList.css" />
