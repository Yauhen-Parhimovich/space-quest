import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';

import {
  createCaseStudy,
  createContentBundle,
  createLabExperiment,
  createSector,
} from '@modules/content/testing';
import type { Sector } from '@modules/content';

import App from './App.vue';
import { ShipChaseView } from './chase';
import { spaceContextKey } from './composables';
import { EchoFragment } from './journal';
import { SPACE_TEXTS_RU } from './model';
import { ProgressEventType, useProgressStore } from './progress';
import { createSpaceRouter, loadScreens } from './router';

beforeAll(loadScreens);

// У игрового сектора нет раздела в Professional.
const echo: Sector = {
  id: 'echo',
  name: 'ECHO',
  topic: 'Signal',
  subtitle: 'Game system',
  summary: 'Fixture summary',
};

const contribution = { role: 'role', boundaries: ['boundary'] };

const content = createContentBundle({
  labs: [
    createLabExperiment({
      id: 'L01',
      slug: 'plan-form',
      track: 'engineering',
      title: 'Fixture lab',
    }),
    createLabExperiment({ id: 'L05', slug: 'no-sandbox-lab', track: 'engineering' }),
    // Песочница есть, но эксперимент запланирован — Space его не показывает.
    createLabExperiment({
      id: 'L02',
      slug: 'planned-lab',
      track: 'engineering',
      title: 'Planned lab',
      publication: { status: 'planned', demo: 'synthetic' },
    }),
  ],
  caseStudies: [
    createCaseStudy({ id: 'G-01', slug: 'complex-forms', title: 'Complex forms' }),
    createCaseStudy({
      id: 'G-04',
      slug: 'other-case',
      engineering: { contribution, context: 'ctx', tradeoffs: ['Other trade-off'], claims: [] },
    }),
  ],
  sectors: [createSector({ id: 'forge', name: 'FORGE', professionalSection: 'projects' }), echo],
});

/** Набор со станцией RELAY — отдельно, чтобы не менять счёт систем в остальных сценариях. */
const relayContent = {
  ...content,
  sectors: [
    ...content.sectors,
    createSector({ id: 'relay', name: 'RELAY', professionalSection: 'contact' }),
  ],
};

// Экраны сцены слушают Esc на window: экран прошлого теста не должен ловить клавишу следующего.
enableAutoUnmount(afterEach);

async function mountAt(path: string, attached = false, bundle = content) {
  const router = createSpaceRouter(createMemoryHistory());
  await router.push(path);
  const wrapper = mount(App, {
    ...(attached ? { attachTo: document.body } : {}),
    global: {
      plugins: [createPinia(), router],
      provide: {
        [spaceContextKey]: {
          locale: 'ru',
          content: bundle,
          texts: SPACE_TEXTS_RU,
          professionalUrl: '/',
        },
      },
    },
  });
  await flushPromises();
  return wrapper;
}

function getProfessionalHrefs(wrapper: Awaited<ReturnType<typeof mountAt>>): string[] {
  return wrapper
    .findAll('a')
    .filter((link) => link.text().includes('Professional'))
    .map((link) => link.attributes('href') ?? '');
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('lists sectors on the galaxy map and shows the selected one in the panel', async () => {
    const wrapper = await mountAt('/');

    expect(wrapper.get('h1').text()).toBe('Карта галактики');
    const chips = wrapper.findAll('.galaxy-screen__row button');
    expect(chips.map((chip) => chip.text())).toEqual(['FORGE', 'ECHO']);
    expect(chips[0]?.attributes('aria-pressed')).toBe('true');
    expect(wrapper.get('.hud-selected-panel h2').text()).toBe('FORGE');
    expect(wrapper.get('.hud-selected-panel').text()).toContain('Открыть раздел в Professional');

    // У игрового сектора нет раздела в Professional — в панели нет и ссылки.
    await chips[1]?.trigger('click');
    expect(wrapper.get('.hud-selected-panel h2').text()).toBe('ECHO');
    expect(wrapper.get('.hud-selected-panel').text()).not.toContain('Professional');
  });

  it('names the skill under the system code in the station header', async () => {
    const wrapper = await mountAt('/sector/forge');

    expect(wrapper.get('.screen-header__subtitle').text()).toBe('Fixture subtitle');
  });

  it('opens the selected sector from the panel in 2d', async () => {
    const wrapper = await mountAt('/');

    expect(wrapper.get('.galaxy-screen__hint').text()).toBe(SPACE_TEXTS_RU.galaxy.hintFlat);
    await wrapper.get('.hud-selected-panel a').trigger('click');
    await flushPromises();

    expect(wrapper.get('h1').text()).toBe('FORGE');
  });

  it('shows the sector missions in the row and the selected one in the panel', async () => {
    const wrapper = await mountAt('/sector/forge');

    expect(wrapper.findAll('.hud-row-chip').map((chip) => chip.text())).toEqual(['G-01', 'G-04']);
    expect(wrapper.get('.hud-selected-panel h2').text()).toBe('Complex forms');
    expect(wrapper.get('.hud-selected-panel__eyebrow').text()).toContain('G-01');
    expect(getProfessionalHrefs(wrapper)).toContain('/projects/complex-forms');

    await wrapper.findAll('.hud-row-chip')[1]?.trigger('click');
    expect(wrapper.get('.hud-selected-panel__eyebrow').text()).toContain('G-04');

    await wrapper.get('a[href="/mission/G-04"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('h1').text()).not.toBe('FORGE');
  });

  it('shows relay channels from the profile and opens the selected one', async () => {
    const wrapper = await mountAt('/sector/relay', false, relayContent);

    const chips = wrapper.findAll('.hud-row-chip').map((chip) => chip.text());
    expect(chips).toEqual(['Email', 'Резюме']);
    expect(wrapper.get('.hud-selected-panel').text()).toContain('fixture@example.com');
    expect(wrapper.find('a[href="mailto:fixture@example.com"]').exists()).toBe(true);

    await wrapper.findAll('.hud-row-chip')[1]?.trigger('click');
    expect(wrapper.get('.hud-selected-panel h2').text()).toBe('Резюме');
    expect(wrapper.find('a[href$="/resume"]').exists()).toBe(true);
  });

  it('opens the station for the asterion sector and counts the visit', async () => {
    const wrapper = await mountAt('/sector/asterion');

    expect(wrapper.get('h1').text()).toBe(SPACE_TEXTS_RU.planned.station.title);
    expect(useProgressStore().checkRecorded(ProgressEventType.SECTOR_VISIT, 'asterion')).toBe(true);
  });

  it('links a sector to its professional section', async () => {
    const wrapper = await mountAt('/sector/forge');

    expect(wrapper.get('h1').text()).toBe('FORGE');
    expect(getProfessionalHrefs(wrapper)).toContain('/projects');
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Галактика');
  });

  it('counts a sector visit once and ignores unknown sectors', async () => {
    await mountAt('/sector/forge');
    await mountAt('/sector/pluto');

    const progress = useProgressStore();
    expect(progress.countEvents(ProgressEventType.SECTOR_VISIT)).toBe(1);
    expect(progress.checkRecorded(ProgressEventType.SECTOR_VISIT, 'forge')).toBe(true);
  });

  it('links a mission to its case page by the case ID', async () => {
    const wrapper = await mountAt('/mission/G-01');

    expect(wrapper.get('h1').text()).toBe('Complex forms');
    expect(getProfessionalHrefs(wrapper)).toContain('/projects/complex-forms');
  });

  it('shows one mission layer at a time, picked by chip or keys 1–3', async () => {
    const wrapper = await mountAt('/mission/G-01', true);
    function panelTitle() {
      return wrapper.get('#mission-layer-title').text();
    }
    function chips() {
      return wrapper.findAll('.mission-screen__row button');
    }

    expect(panelTitle()).toBe('Слой 1 / Сводка');
    expect(wrapper.text()).toContain('Fixture problem');
    expect(wrapper.text()).toContain('Слоёв изучено 1/3');
    expect(chips().map((chip) => chip.text())).toEqual([
      '1 · Сводка',
      '2 · Инженерная глубина',
      '3 · Исследование',
      '⚑ Челлендж',
    ]);

    await chips()[1]?.trigger('click');
    expect(panelTitle()).toBe('Слой 2 / Инженерная глубина');
    expect(wrapper.text()).toContain('Fixture trade-off');
    expect(wrapper.text()).toContain('Fixture claim');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: '3' }));
    await flushPromises();
    expect(panelTitle()).toBe('Слой 3 / Исследование');
    expect(wrapper.get('.mission-screen__panel a[href="/sector/forge"]').text()).toBe('FORGE');
    expect(wrapper.text()).toContain('Слоёв изучено 3/3');
    expect(wrapper.text()).toContain('К системе FORGE');
    wrapper.unmount();
  });

  it('draws the case hologram over its lab instead of a vector core', async () => {
    const wrapper = await mountAt('/mission/G-04');
    const image = wrapper.get('.mission-hologram__image');

    expect(wrapper.find('.mission-core').exists()).toBe(false);
    expect(image.attributes('src')).toContain('hologram-g-04');
    wrapper.unmount();
  });

  it('counts the mission inspection once per case', async () => {
    await mountAt('/mission/G-01');
    await mountAt('/mission/G-01');
    await mountAt('/mission/G-99');
    const progress = useProgressStore();
    expect(progress.countEvents(ProgressEventType.CASE_INSPECTED)).toBe(1);
  });

  it('explains a wrong pick, then debriefs the right one and counts it once', async () => {
    const wrapper = await mountAt('/mission/G-01', true);
    const progress = useProgressStore();
    const { challenge } = SPACE_TEXTS_RU.mission;
    await wrapper.findAll('.mission-screen__row button')[3]?.trigger('click');

    function findOption(text: string) {
      return wrapper.findAll('.mission-challenge button').find((item) => item.text() === text);
    }

    await findOption('Other trade-off')?.trigger('click');
    await flushPromises();
    expect(progress.countEvents(ProgressEventType.CHALLENGE_PASSED)).toBe(0);
    expect(wrapper.get('.mission-challenge h2').text()).toBe(challenge.wrong);
    expect(document.activeElement?.id).toBe('mission-challenge-title');
    expect(wrapper.get('.mission-challenge [role="status"]').text()).toContain('G-04');
    expect(wrapper.text()).toContain(`Fixture decision ${challenge.hintQuestion}`);
    expect(findOption('Other trade-off')).toBeUndefined();

    await findOption('Fixture trade-off')?.trigger('click');
    await flushPromises();
    expect(progress.countEvents(ProgressEventType.CHALLENGE_PASSED)).toBe(1);
    expect(wrapper.get('.mission-challenge [role="status"]').text()).toBe(challenge.passed);
    expect(wrapper.get('#mission-layer-title').text()).toBe('✓ Челлендж пройден · 1 из 2');
    expect(wrapper.get('.mission-debrief').text()).toContain('Fixture outcome');
    expect(wrapper.get('.mission-debrief a[href="/station/lab/L01"]').text()).toBe(
      'Проверить в песочнице L01',
    );

    await wrapper.get('.mission-debrief a[href="/mission/G-04"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('#mission-layer-title').text()).toBe('Слой 1 / Сводка');
    expect(wrapper.text()).toContain('Слоёв изучено 1/3');
    wrapper.unmount();
  });

  it('counts the steps in place, then debriefs the right order', async () => {
    const steps = ['one', 'two', 'three', 'four'];
    const bundle = createContentBundle({
      caseStudies: [createCaseStudy({ id: 'G-01', challenge: { steps } })],
      sectors: content.sectors,
    });
    const wrapper = await mountAt('/mission/G-01', true, bundle);
    const progress = useProgressStore();
    const { order } = SPACE_TEXTS_RU.mission.challenge;
    await wrapper.findAll('.mission-screen__row button')[3]?.trigger('click');
    expect(wrapper.get('#mission-layer-title').text()).toBe(
      SPACE_TEXTS_RU.mission.layers.challenge,
    );
    expect(wrapper.get('#mission-challenge-title').text()).toBe(order.title);

    await wrapper.get('.mission-steps > button').trigger('click');
    await flushPromises();
    expect(wrapper.get('.mission-challenge h2').text()).toBe(order.wrong);
    expect(wrapper.get('.mission-challenge__block--wrong').text()).toMatch(/мест\S+: [0-3] из 4/);
    expect(document.activeElement?.id).toBe('mission-challenge-title');
    expect(progress.countEvents(ProgressEventType.CHALLENGE_PASSED)).toBe(0);

    // Взять нужный шаг и нажать ручку того места, где он должен стоять.
    async function placeStep(index: number): Promise<void> {
      const handles = wrapper.findAll('[data-step-id]');
      await wrapper.get(`[data-step-id="${index}"]`).trigger('click');
      await handles[index]?.trigger('click');
    }
    await placeStep(0);
    await placeStep(1);
    await placeStep(2);
    await wrapper.get('.mission-steps > button').trigger('click');
    await flushPromises();
    expect(wrapper.get('.mission-challenge h2').text()).toBe(order.passed);
    expect(wrapper.findAll('.mission-debrief li').map((item) => item.text())).toEqual(steps);
    expect(progress.countEvents(ProgressEventType.CHALLENGE_PASSED)).toBe(1);
    wrapper.unmount();
  });

  it('explains a wrong line, then debriefs the found violation', async () => {
    const lines = [
      { code: 'first()', note: 'First is fine.' },
      { code: '' },
      { code: 'second()', note: 'Second breaks the rule.', violation: true },
    ];
    const bundle = createContentBundle({
      caseStudies: [
        createCaseStudy({ id: 'G-01', challenge: { violation: { question: 'Where?', lines } } }),
      ],
      sectors: content.sectors,
    });
    const wrapper = await mountAt('/mission/G-01', true, bundle);
    const progress = useProgressStore();
    const { violation } = SPACE_TEXTS_RU.mission.challenge;
    await wrapper.findAll('.mission-screen__row button')[3]?.trigger('click');
    expect(wrapper.get('.mission-challenge h2').text()).toBe('Where?');
    expect(wrapper.text()).toContain(violation.synthetic);
    expect(wrapper.findAll('[role="option"]')).toHaveLength(2);

    await wrapper.findAll('[role="option"]')[0]?.trigger('click');
    await flushPromises();
    expect(wrapper.get('.mission-challenge h2').text()).toBe(violation.wrong);
    expect(wrapper.get('.mission-challenge__block--wrong').text()).toContain('First is fine.');
    expect(wrapper.get('[aria-selected="true"]').text()).toContain('✕ 1');
    expect(document.activeElement?.id).toBe('mission-challenge-title');
    expect(progress.countEvents(ProgressEventType.CHALLENGE_PASSED)).toBe(0);

    // Пустая строка пропускается: одна стрелка вниз — и активна третья.
    const listbox = wrapper.get('[role="listbox"]');
    await listbox.trigger('keydown', { key: 'ArrowDown' });
    await listbox.trigger('keydown', { key: 'ArrowDown' });
    expect(listbox.attributes('aria-activedescendant')).toBe('mission-violation-line-2');
    await listbox.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(wrapper.get('.mission-challenge h2').text()).toBe(violation.passed);
    expect(wrapper.get('.mission-debrief').text()).toContain('Second breaks the rule.');
    expect(progress.countEvents(ProgressEventType.CHALLENGE_PASSED)).toBe(1);
    wrapper.unmount();
  });

  it('shows the station hub without the wing that has no sandboxes', async () => {
    const wrapper = await mountAt('/station');

    expect(wrapper.get('h1').text()).toBe('Исследовательская станция');
    expect(wrapper.text()).toContain('Инженерная лаборатория');
    expect(wrapper.text()).not.toContain('Творческая площадка');
    expect(wrapper.get('[aria-current="page"]').text()).toContain('Станция');
  });

  it('goes back to the map on Escape from the station and from a mission', async () => {
    const station = await mountAt('/station');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(station.get('h1').text()).toBe('Карта галактики');
    station.unmount();

    const mission = await mountAt('/mission/G-01');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(mission.find('.mission-screen').exists()).toBe(false);
    expect(mission.find('.sector-screen').exists()).toBe(true);
  });

  it('shows only wings with sandboxes and opens the selected one on a repeated pick', async () => {
    const wrapper = await mountAt('/station');
    const panel = wrapper.get('.hud-selected-panel');

    expect(panel.text()).toContain('1 песочница');
    expect(panel.text()).toContain('Fixture lab');
    expect(panel.text()).not.toContain('Planned lab');
    expect(panel.text()).toContain(SPACE_TEXTS_RU.station.sandboxNote);
    expect(panel.get('a[href="/station/engineering"]').text()).toContain('Открыть отсек');

    const chips = wrapper.findAll('.station-screen__row button');
    expect(chips.map((chip) => chip.text())).toEqual(['Инженерная лаборатория · 1']);
    await chips[0]?.trigger('click');
    await flushPromises();
    expect(wrapper.get('h1').text()).toBe('Инженерная лаборатория');
  });

  it('lists only sandboxes of the wing with links to the station', async () => {
    const wrapper = await mountAt('/station/engineering');

    expect(wrapper.get('h1').text()).toBe('Инженерная лаборатория');
    expect(wrapper.get('a[href="/station/lab/L01"]').text()).toContain('Запустить песочницу');
    expect(wrapper.text()).toContain('1 песочница');
    expect(wrapper.text()).not.toContain('L05');
    expect(wrapper.text()).not.toContain('Planned lab');
    expect(wrapper.find('[role="group"]').exists()).toBe(false);
    expect(getProfessionalHrefs(wrapper)).toContain('/lab');
  });

  it('runs the sandbox on the station and counts the launch once', async () => {
    const wrapper = await mountAt('/station/lab/L01');
    // Песочница грузится лениво: ждём её вкладки.
    await vi.waitFor(() => expect(wrapper.find('[role="tablist"]').exists()).toBe(true));

    expect(wrapper.get('h1').text()).toBe('Fixture lab');
    expect(wrapper.get('a[href="/station/engineering"]').text()).toBe('← К отсеку');
    expect(getProfessionalHrefs(wrapper)).toContain('/lab/plan-form');

    await mountAt('/station/lab/L01');
    await mountAt('/station/lab/L05');
    const progress = useProgressStore();
    expect(progress.countEvents(ProgressEventType.LAB_EXPERIMENT)).toBe(1);
    expect(progress.checkRecorded(ProgressEventType.LAB_EXPERIMENT, 'L01')).toBe(true);
  });

  it.each(['L05', 'L02'])('shows not found for %s without a public sandbox', async (id) => {
    const wrapper = await mountAt(`/station/lab/${id}`);

    expect(wrapper.find('.not-found-screen').exists()).toBe(true);
    expect(useProgressStore().countEvents(ProgressEventType.LAB_EXPERIMENT)).toBe(0);
  });

  it('shows an empty state for a wing without experiments', async () => {
    const wrapper = await mountAt('/station/creative');

    expect(wrapper.get('h1').text()).toBe('Творческая площадка');
    expect(wrapper.text()).toContain(SPACE_TEXTS_RU.station.empty);
    expect(wrapper.text()).toContain('там 1 песочница');
    expect(wrapper.get('main a[href="/station/engineering"]').text()).toContain(
      'Инженерная лаборатория',
    );
  });

  it('runs terminal commands: navigation, status and unknown input', async () => {
    const wrapper = await mountAt('/terminal');

    expect(wrapper.get('h1').text()).toBe('Терминал');
    await wrapper.get('main input').setValue('status');
    await wrapper.get('main form').trigger('submit');
    expect(wrapper.get('[role="log"]').text()).toContain('Системы: 0/2');

    await wrapper.get('main input').setValue('rm -rf /');
    await wrapper.get('main form').trigger('submit');
    expect(wrapper.get('[role="log"]').text()).toContain('Неизвестная команда');
    expect(wrapper.get('h1').text()).toBe('Терминал');

    await wrapper.get('main input').setValue('inspect g-01');
    await wrapper.get('main form').trigger('submit');
    await flushPromises();
    expect(wrapper.get('h1').text()).toBe('Complex forms');
  });

  it('completes a command with Tab and recalls history with the arrow keys', async () => {
    const wrapper = await mountAt('/terminal');
    const input = wrapper.get<HTMLInputElement>('main input');

    await input.setValue('sta');
    await input.trigger('keydown', { key: 'Tab' });
    expect(input.element.value).toBe('status');

    await wrapper.get('main form').trigger('submit');
    await input.trigger('keydown', { key: 'ArrowUp' });
    expect(input.element.value).toBe('status');
  });

  it('runs a command from its button', async () => {
    const wrapper = await mountAt('/terminal');

    const help = wrapper.findAll('button').find((button) => button.text().startsWith('help'));
    await help?.trigger('click');
    expect(wrapper.get('[role="log"]').text()).toContain('Доступные команды');
  });

  it('puts the chosen case into the input without leaving the screen', async () => {
    const wrapper = await mountAt('/terminal');

    await wrapper.get('main select').setValue('g-01');
    expect(wrapper.get<HTMLInputElement>('main input').element.value).toBe('inspect g-01');
    expect(wrapper.get('h1').text()).toBe('Терминал');
  });

  it.each(['/nowhere/at/all', '/sector/pluto', '/mission/G-99', '/station/lab/L99'])(
    'falls back safely for %s',
    async (path) => {
      const wrapper = await mountAt(path);

      expect(wrapper.get('h1').text()).toBe('Здесь пусто');
      expect(wrapper.text()).toContain('К карте галактики');
    },
  );

  it('plots a course in free flight and returns to the nearest system on Escape', async () => {
    const wrapper = await mountAt('/ship', true);

    expect(wrapper.get('h1').text()).toBe('Свободный полёт');
    expect(wrapper.get('.hud-flight-radar').text()).toContain('FORGE');
    expect(wrapper.find('.ship-chase-view canvas').exists()).toBe(true);
    // 2D: статичный кадр без метки корабля.
    expect(wrapper.find('.ship-chase-view__tag').exists()).toBe(false);

    const echoCourse = wrapper
      .findAll('.ship-screen__systems button')
      .find((button) => button.text() === 'ECHO');
    await echoCourse?.trigger('click');
    expect(echoCourse?.attributes('aria-pressed')).toBe('true');
    expect(wrapper.get('.ship-screen__status').text()).toBe('Курс на ECHO');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();

    expect(wrapper.get('h1').text()).toBe('Карта галактики');
    expect(useProgressStore().checkRecorded(ProgressEventType.FLIGHT_COMPLETED, 'ship')).toBe(true);
    expect(document.activeElement?.textContent.trim()).toBe('FORGE');
    wrapper.unmount();
  });

  it('picks an unlocked ship paint in the journal and flies with it and the trail', async () => {
    // Прогресс схемы v1: обе системы фикстуры и вылет — «Полная карта» и «Первый вылет».
    const at = '2026-12-01T10:00:00.000Z';
    localStorage.setItem(
      'dev-quest:space:progress',
      JSON.stringify({
        schemaVersion: 1,
        events: [
          { type: 'sector_visit', id: 'forge', at },
          { type: 'sector_visit', id: 'echo', at },
          { type: 'flight_completed', id: 'ship', at },
        ],
      }),
    );
    const journal = await mountAt('/journal');

    const paints = journal.findAll('.journal-screen__paint');
    expect(paints.map((paint) => paint.text())).toEqual([
      'СтальВыбрана',
      'ЛатуньОткрыта',
      'Слоновая костьОткроется за «Архивариус»',
      'ЗолотоОткроется за скрытое достижение',
    ]);
    expect(paints[2]?.get('input').attributes('disabled')).toBeDefined();
    expect(journal.text()).toContain('Награда: окраска «Латунь»');

    await paints[1]?.get('input').setValue(true);
    expect(useProgressStore().shipPaint).toBe('brass');
    journal.unmount();

    const flight = await mountAt('/ship');
    const view = flight.findComponent(ShipChaseView);
    expect(view.props('hull')).toBe('#a67d48');
    expect(view.props('trail')).toBe(true);
    flight.unmount();
  });

  it('scans a system and deep space in free flight, one scan per recharge', async () => {
    const wrapper = await mountAt('/ship', true);
    // Перезарядка сканера — таймер, автопилот — кадры; setImmediate для flushPromises настоящий.
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'],
    });
    const progress = useProgressStore();
    const scanButton = wrapper.get('.ship-screen__scan-button');

    await scanButton.trigger('click');
    expect(wrapper.get('.ship-screen__scanner').text()).toContain('В радиусе пусто');
    expect(scanButton.text()).toContain('Перезарядка');
    await scanButton.trigger('click');
    expect(wrapper.get('.ship-screen__scanner').text()).toContain('В радиусе пусто');

    async function courseTo(name: string): Promise<void> {
      await wrapper
        .findAll('.ship-screen__systems button')
        .find((button) => button.text() === name)
        ?.trigger('click');
      // Автопилот долетает до любой системы карты меньше чем за 4 с.
      vi.advanceTimersByTime(4000);
      await flushPromises();
    }
    await courseTo('FORGE');
    expect(scanButton.text()).toContain('Скан');
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    await flushPromises();
    expect(progress.checkRecorded(ProgressEventType.SCAN, 'forge')).toBe(true);
    const scanner = wrapper.get('.ship-screen__scanner');
    expect(scanner.text()).toContain('FORGE');
    expect(scanner.text()).toContain('в радиусе');
    expect(scanner.get('a[href="/sector/forge"]').text()).toContain('Открыть систему');

    await courseTo('ECHO');
    await scanButton.trigger('click');
    expect(progress.checkRecorded(ProgressEventType.SCAN, 'deep-space')).toBe(true);
    expect(wrapper.get('.ship-screen__scanner').text()).toContain('Глубокий космос');
    await flushPromises();
    expect(progress.checkRecorded(ProgressEventType.SECRET_FOUND, 'echo-1')).toBe(true);
    wrapper.unmount();
    vi.useRealTimers();
  });

  it('reveals the ECHO signal fragment by fragment and decodes it with listen', async () => {
    const wrapper = await mountAt('/sector/echo');
    const progress = useProgressStore();
    function panel() {
      return wrapper.get('.sector-screen__panel');
    }

    expect(wrapper.get('.sector-screen__marks-title').text()).toBe('Фрагменты · 0 / 5');
    expect(panel().text()).toContain('сканируйте край карты');
    expect(panel().text()).toContain('░▒▓ шум ▓▒░');
    expect(wrapper.findAll('.hud-row-chip--visited')).toHaveLength(0);

    progress.recordEvent(ProgressEventType.SCAN, 'deep-space');
    await flushPromises();
    expect(progress.checkRecorded(ProgressEventType.SECRET_FOUND, 'echo-1')).toBe(true);
    expect(wrapper.get('.sector-screen__marks-title').text()).toBe('Фрагменты · 1 / 5');
    expect(panel().text()).toContain('Говорит зонд');
    expect(panel().text()).toContain('принят · 1/5');
    expect(wrapper.findAll('.hud-row-chip--visited')).toHaveLength(1);
    const play = panel()
      .findAll('button')
      .find((button) => button.text().includes('Воспроизвести фрагмент'));
    await play?.trigger('click');
    expect(panel().classes()).toContain('sector-screen__panel--playing');

    const router = wrapper.vm.$router;
    async function listen(): Promise<string> {
      await router.push('/terminal');
      await flushPromises();
      await wrapper.get('main input').setValue('listen');
      await wrapper.get('main form').trigger('submit');
      return wrapper.get('[role="log"]').text();
    }
    expect(await listen()).toContain('Сигнал слишком слаб');
    expect(progress.checkRecorded(ProgressEventType.SECRET_FOUND, 'echo-5')).toBe(false);

    for (const fragment of ['echo-2', 'echo-3', 'echo-4']) {
      progress.recordEvent(ProgressEventType.SECRET_FOUND, fragment);
    }
    expect(await listen()).toContain('Сигнал расшифрован');
    expect(progress.checkRecorded(ProgressEventType.SECRET_FOUND, 'echo-5')).toBe(true);

    await router.push('/sector/echo');
    await flushPromises();
    expect(panel().get('h2').text()).toBe('Фрагмент 5');
    expect(panel().text()).toContain('Сигнал расшифрован');
    expect(wrapper.findAll('.hud-row-chip--visited')).toHaveLength(5);
  });

  it('keeps sound off until the switch and its volumes apart from the progress', async () => {
    const wrapper = await mountAt('/journal');
    const toggle = wrapper.get('.space-shell__sound');
    expect(toggle.attributes('aria-pressed')).toBe('false');

    await toggle.trigger('click');
    await flushPromises();
    expect(toggle.attributes('aria-pressed')).toBe('true');

    const ranges = wrapper.findAll<HTMLInputElement>('input[type="range"]');
    expect(ranges).toHaveLength(2);
    await ranges[0]?.setValue('25');
    expect(JSON.parse(localStorage.getItem('dev-quest:space:sound') ?? '{}')).toMatchObject({
      enabled: true,
      fx: 25,
    });

    await wrapper.get('.journal-screen__reset button').trigger('click');
    expect(localStorage.getItem('dev-quest:space:sound')).not.toBeNull();
  });

  it('switches the scene mode from the HUD and applies it at once', async () => {
    const wrapper = await mountAt('/journal');
    const modes = wrapper.findAll<HTMLInputElement>('.hud-mode-switch input');
    expect(modes.map((mode) => mode.element.value)).toEqual(['auto', '3d', 'lite', '2d']);
    // В jsdom нет WebGL, но 3D и Lite доступны: сцены рисуются без него.
    expect(modes[1]?.attributes('disabled')).toBeUndefined();
    await modes[1]?.setValue(true);
    expect(localStorage.getItem('dev-quest:space:render')).toBe('3d');
    expect(wrapper.get('.journal-screen__graphics [role="status"]').text()).toContain('Полный');

    await modes[3]?.setValue(true);
    expect(localStorage.getItem('dev-quest:space:render')).toBe('2d');
    expect(wrapper.find('.hud-mode-switch__option--selected').text()).toBe('2D');
    expect(wrapper.get('.journal-screen__graphics [role="status"]').text()).toContain('2D');
  });

  it('marks the current section in the HUD rail', async () => {
    const wrapper = await mountAt('/sector/forge');
    const current = wrapper.get('.space-shell__rail [aria-current="page"]');
    expect(current.text()).toContain('Галактика');
  });

  it('keeps the rest of the sections, graphics and sound in the more sheet', async () => {
    const wrapper = await mountAt('/journal');
    expect(wrapper.get('.space-shell__title').text()).toBe('Журнал');
    const more = wrapper.get('.space-shell__nav-more button');
    expect(more.attributes('aria-expanded')).toBe('false');

    await more.trigger('click');
    await vi.dynamicImportSettled();
    await flushPromises();
    expect(more.attributes('aria-expanded')).toBe('true');

    const sheet = wrapper.get('.space-more-sheet');
    expect(sheet.findAll('a').map((link) => link.text())).toEqual(['Терминал', 'Архитектура']);
    await sheet.get<HTMLInputElement>('input[value="2d"]').setValue(true);
    expect(localStorage.getItem('dev-quest:space:render')).toBe('2d');
    // Группы радиокнопок разные: выбор в листе виден и в HUD.
    expect(wrapper.findAll('.hud-mode-switch__option--selected')).toHaveLength(2);
    expect(wrapper.findAll('.hud-mode-switch input[value="2d"]:checked')).toHaveLength(2);

    await sheet.get('a').trigger('click');
    await flushPromises();
    expect(more.attributes('aria-expanded')).toBe('false');
    expect(more.classes()).toContain('space-shell__link--current');
    expect(wrapper.get('.space-shell__title').text()).toBe('Терминал');
  });
});

/** Полное прохождение набора: 100% и последний ранг. */
function completeExploration(): void {
  const progress = useProgressStore();
  for (const id of ['forge', 'echo']) {
    progress.recordEvent(ProgressEventType.SECTOR_VISIT, id);
  }
  for (const id of ['G-01', 'G-04']) {
    progress.recordEvent(ProgressEventType.CASE_INSPECTED, id);
  }
  progress.recordEvent(ProgressEventType.LAB_EXPERIMENT, 'L01');
  for (const id of Object.values(EchoFragment)) {
    progress.recordEvent(ProgressEventType.SECRET_FOUND, id);
  }
}

describe('finale', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('sums up the exploration so far and leads back to the map', async () => {
    const wrapper = await mountAt('/journal/summary');

    expect(wrapper.get('h1').text()).toBe(SPACE_TEXTS_RU.finale.partial.title);
    expect(wrapper.find('.finale-screen__skill--locked').exists()).toBe(true);
    expect(wrapper.get('.finale-screen__actions a').text()).toBe(SPACE_TEXTS_RU.finale.explore);
    expect(wrapper.get('.space-shell__rail [aria-current="page"]').text()).toContain('Журнал');
  });

  it('turns into the final summary with the resume first at 100%', async () => {
    const wrapper = await mountAt('/journal/summary');
    completeExploration();
    await flushPromises();

    expect(wrapper.get('h1').text()).toBe(SPACE_TEXTS_RU.finale.complete.title);
    expect(wrapper.find('.finale-screen__skill--locked').exists()).toBe(false);
    expect(wrapper.get('a.finale-screen__skill').attributes('href')).toBe(
      '/expertise#architecture',
    );
    expect(wrapper.get('.finale-screen__actions a').attributes('href')).toBe('/resume');
  });

  it('announces a new rank, but not the saved one nor a reset', async () => {
    const wrapper = await mountAt('/journal');
    const toast = wrapper.get('.space-shell__toast');
    expect(toast.text()).toBe('');

    useProgressStore().recordEvent(ProgressEventType.SECTOR_VISIT, 'forge');
    useProgressStore().recordEvent(ProgressEventType.CASE_INSPECTED, 'G-01');
    await vi.waitFor(() => expect(toast.text()).toContain('«Штурман»'));
    expect(toast.find('a').exists()).toBe(false);

    await wrapper.get('.journal-screen__reset button').trigger('click');
    expect(toast.text()).toBe('');
  });

  it('leads from the last toast to the summary and starts over from the journal', async () => {
    const wrapper = await mountAt('/journal');
    completeExploration();
    const toast = wrapper.get('.space-shell__toast');
    await vi.waitFor(() =>
      expect(toast.text()).toContain(SPACE_TEXTS_RU.finale.toast.completeTitle),
    );
    expect(wrapper.find('.journal-screen__rank--complete').exists()).toBe(true);
    const reset = wrapper.get('.journal-screen__reset button');
    expect(reset.text()).toBe(SPACE_TEXTS_RU.finale.restart);

    await toast.get('a').trigger('click');
    await flushPromises();
    expect(wrapper.get('h1').text()).toBe(SPACE_TEXTS_RU.finale.complete.title);
    expect(toast.text()).toBe('');
  });
});

describe('onboarding', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows the card once, then a hint until the first action', async () => {
    const wrapper = await mountAt('/', true);
    expect(wrapper.get('dialog').attributes('open')).toBeDefined();
    expect(wrapper.find('.first-action-hint__panel').exists()).toBe(false);

    await wrapper.findAll('.intro-card__actions button')[1]?.trigger('click');
    await flushPromises();
    expect(wrapper.find('dialog').exists()).toBe(false);
    expect(document.activeElement?.textContent.trim()).toBe('FORGE');
    expect(wrapper.get('.first-action-hint__panel').text()).toContain(
      SPACE_TEXTS_RU.onboarding.hint,
    );

    await wrapper.findAll('.galaxy-screen__row button')[1]?.trigger('click');
    expect(wrapper.find('.first-action-hint__panel').exists()).toBe(false);
    wrapper.unmount();

    const again = await mountAt('/');
    expect(again.find('dialog').exists()).toBe(false);
    expect(again.find('.first-action-hint__panel').exists()).toBe(false);
  });

  it('leads along the quick route by progress events and ends on demand', async () => {
    const wrapper = await mountAt('/', true, relayContent);
    await wrapper.get('.intro-card__actions button').trigger('click');
    await flushPromises();

    // В фикстуре нет ASTERION: в маршруте миссия и RELAY.
    expect(wrapper.get('.hud-row-chip--next').text()).toBe('FORGE Дальше · 1/2');
    expect(wrapper.get('.route-tracker__step--current a').attributes('href')).toBe('/mission/G-01');

    const progress = useProgressStore();
    progress.recordEvent(ProgressEventType.CASE_INSPECTED, 'G-01');
    await flushPromises();
    expect(wrapper.get('.hud-row-chip--next').text()).toContain('RELAY');

    progress.recordEvent(ProgressEventType.SECTOR_VISIT, 'relay');
    await flushPromises();
    expect(wrapper.get('.route-tracker').text()).toContain(SPACE_TEXTS_RU.onboarding.completed);

    await wrapper.get('.route-tracker__finish').trigger('click');
    expect(wrapper.find('.route-tracker').exists()).toBe(false);
    expect(wrapper.find('.first-action-hint__panel').exists()).toBe(false);
  });

  it('brings the card back from the journal', async () => {
    const first = await mountAt('/');
    await first.findAll('.intro-card__actions button')[1]?.trigger('click');
    first.unmount();

    const wrapper = await mountAt('/journal');
    await wrapper.get('a[href="/?intro=1"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('dialog').exists()).toBe(true);
  });
});
