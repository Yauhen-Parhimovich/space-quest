import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { LabDemo } from '@modules/lab-demos';

import { getLabDemoLinks, LAB_DEMO_STACK } from '../model';
import { LAB_DEMO_META_LABELS } from './LabDemoMeta.constants.ts';
import LabDemoMeta from './LabDemoMeta.vue';

describe('LabDemoMeta', () => {
  it.each(['ru', 'en'] as const)('shows the stack, contribution and links in %s', (locale) => {
    const demo = LabDemo.CONTRACT_DRIFT;
    const wrapper = mount(LabDemoMeta, { props: { demo, locale } });
    const labels = LAB_DEMO_META_LABELS[locale];
    const links = getLabDemoLinks(demo);

    expect(wrapper.text()).toContain(LAB_DEMO_STACK[demo][locale]);
    expect(wrapper.text()).toContain(labels.contributionText);
    expect(wrapper.findAll('a').map((link) => [link.attributes('href'), link.text()])).toEqual([
      [links.source, expect.stringContaining(labels.source)],
      [links.tests, expect.stringContaining(labels.tests)],
    ]);
  });
});
