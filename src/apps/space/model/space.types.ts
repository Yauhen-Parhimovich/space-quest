import type { ComputedRef } from 'vue';

import type {
  ContentBundle,
  LabTrack,
  Locale,
  ProfessionalSection,
  PublicationStatus,
} from '@modules/content';
import type { LabLabels } from '@modules/lab';
import type { RenderMode, RenderPreference } from '@modules/renderer';

import type { ArchLayer, ArchNodeId, ArchStatus } from '../architecture';
import type { SoundChannel } from '../audio';
import type { ChallengeKind } from '../challenge';
import type { ShipPaint } from '../cosmetics';
import type { EchoTexts } from '../echo';
import type { FinaleTexts } from '../finale';
import type { FlightControl } from '../flight';
import type { AchievementId, ExplorerRank } from '../journal';
import type { MissionLayer } from '../mission';
import type { OnboardingTexts } from '../onboarding';
import type { RelayTexts } from '../relay';
import type { SceneNotice } from '../scene';
import type { TerminalTexts } from '../terminal';
import type { CinematicKind, RouteName } from './space.enums.ts';

/** Экраны, шапки которых лежат в `texts.planned` (в каркасе они были заглушками). */
type PlannedRouteName =
  | typeof RouteName.STATION
  | typeof RouteName.STATION_ENGINEERING
  | typeof RouteName.STATION_CREATIVE
  | typeof RouteName.TERMINAL
  | typeof RouteName.JOURNAL
  | typeof RouteName.SHIP
  | typeof RouteName.ARCHITECTURE;

/** Пункты глобальной навигации. */
export type NavRouteName =
  | typeof RouteName.GALAXY
  | typeof RouteName.STATION
  | typeof RouteName.TERMINAL
  | typeof RouteName.JOURNAL
  | typeof RouteName.SHIP
  | typeof RouteName.ARCHITECTURE;

export type NavRoute = { name: NavRouteName; path: string; glyph: string };

/** Где находится посетитель: имя маршрута и смысловой ID (сектор или кейс), если он есть. */
export type SpaceLocation = { name: RouteName; id: string };

/**
 * Ролик, который ждёт показа, и адрес экрана, куда он приведёт: перелёт к станции `targetId` (с
 * карты или от станции `originId`) или отлёт со станции `originId` на карту.
 */
export type CinematicRequest =
  | { kind: typeof CinematicKind.FLIGHT; path: string; targetId: string; originId?: string }
  | { kind: typeof CinematicKind.RETURN; path: string; originId: string };

type ScreenTexts = { eyebrow: string; title: string; lead: string };

/** Формы слова по категориям `Intl.PluralRules`; `other` — запасная для любой категории. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export type SpaceTexts = {
  skipLink: string;
  brandName: string;
  brandSub: string;
  /** Короткая подпись знака в рейле HUD. */
  brandCode: string;
  /** Подпись переключателя режима сцены в верхней панели HUD. */
  sceneMode: string;
  navLabel: string;
  mode: string;
  professional: string;
  nav: Record<NavRouteName, string>;
  galaxy: ScreenTexts & {
    sectorsTitle: string;
    sectorEyebrow: string;
    /** Доступное имя сцены карты. */
    sceneLabel: string;
    /** Подпись счётчика посещённых систем в HUD. */
    visited: string;
    /** Действие панели выбранной системы: перелёт (3D, Lite) или переход (2D). */
    fly: string;
    go: string;
    toProfessional: string;
    /** Статус системы в панели выбранной: посещена или нет. */
    statusVisited: string;
    statusNew: string;
    /** Подсказка ряда систем; в 2D — про статичный кадр. */
    hint: string;
    hintFlat: string;
    /** Объявление скринридеру по окончании киношного перелёта: «Прибытие: FORGE». */
    arrival: string;
  };
  onboarding: OnboardingTexts;
  sector: {
    eyebrow: string;
    toProfessional: string;
    gameOnly: string;
    /** Начало доступного имени сцены, к нему добавляется название сектора. */
    sceneLabel: string;
    /** Ссылка назад на карту галактики. */
    back: string;
    /** Заголовок ряда меток под сценой, к нему добавляется число миссий. */
    marksTitle: string;
    missionEyebrow: string;
    openMission: string;
    /** Статус миссии в панели: кейс изучен или нет. */
    statusPassed: string;
    statusNew: string;
    /** Подпись метки раздела Professional на станции. */
    sectionSubtitle: string;
    /** Метки разделов Professional на станциях (HELIX, CHRONOS, NEXUS): название и лид панели. */
    sections: Partial<Record<ProfessionalSection, { title: string; lead: string }>>;
    /** Станция RELAY: каналы связи вместо миссий. */
    relay: RelayTexts;
    hint: string;
    hintFlat: string;
  };
  mission: {
    eyebrow: string;
    toProfessional: string;
    /** Слои миссии: сводка за 30 секунд, инженерная глубина, исследование и челлендж. */
    layers: Record<MissionLayer, string>;
    /** «Слой» — номер слоя на метке, в заголовке панели и на кнопке следующего слоя. */
    layerTag: string;
    /** Подпись метки челленджа под названием: что нужно сделать. */
    challengeHint: Record<ChallengeKind, string>;
    /** «Слоёв изучено» — счётчик открытых за визит слоёв. */
    studied: string;
    /** Заголовок ряда слоёв и доступное имя меток. */
    layersTitle: string;
    /** «Что вы видите» — надпись строки о голограмме в шапке миссии. */
    seeing: string;
    /** Доступное имя голограммы кейса; описание — строка «что вы видите». */
    hologramAlt: string;
    toSystem: string;
    hint: string;
    hintFlat: string;
    problem: string;
    decision: string;
    outcome: string;
    context: string;
    stack: string;
    tradeoffs: string;
    claims: string;
    sector: string;
    labs: string;
    /** Необязательный челлендж: «выберите компромисс», тексты «расставьте шаги» — в `order`. */
    challenge: {
      title: string;
      lead: string;
      /** «Челлендж пройден · 1 из 7» — надзаголовок панели после верного ответа. */
      passedTag: string;
      of: string;
      /** Заголовки разбора: верный и неверный ответ. */
      passed: string;
      wrong: string;
      /** «Ваш ответ — из миссии G-02 «…»»: кавычки свои у каждого языка. */
      wrongSource: { before: string; open: string; close: string };
      hint: string;
      hintQuestion: string;
      rest: string;
      note: string;
      price: string;
      gain: string;
      alternatives: string;
      /** «Проверить в песочнице» — к тексту добавляется код песочницы. */
      checkLab: string;
      nextMission: string;
      /** «Расставьте шаги»: перетаскивание, клавиатура и проверка порядка (10.S4b). */
      order: {
        title: string;
        lead: string;
        /** Подсказка управления; описывает и ручки шагов. */
        help: string;
        passed: string;
        wrong: string;
        /** «На своих местах: 2 из 5». */
        placed: string;
        wrongText: string;
        rest: string;
        check: string;
        /** Имя ручки: «Переместить шаг 2: …». */
        handle: string;
        /** Объявления для скринридера. */
        grabbed: string;
        dropped: string;
        canceled: string;
        position: string;
        /** Заголовки разбора: верный порядок и цена. */
        steps: string;
        price: string;
      };
      /** «Найдите нарушение»: заголовок задания — вопрос из контента (10.S4c). */
      violation: {
        lead: string;
        /** Метка фрагмента: данные выдуманы. */
        synthetic: string;
        /** Доступное имя списка строк. */
        lines: string;
        help: string;
        passed: string;
        wrong: string;
        /** «Ваш ответ — строка 5». */
        wrongSource: string;
        /** «Нарушение — строка 9» в разборе. */
        found: string;
      };
    };
    /** Подписи статусов утверждений: смысл не должен зависеть от цвета бейджа. */
    status: Record<PublicationStatus, string>;
  };
  /** Заголовки экранов; у станции и её отсеков они же служат шапкой готовых экранов. */
  planned: Record<PlannedRouteName, ScreenTexts>;
  station: {
    baysTitle: string;
    openBay: string;
    /** Надзаголовок панели отсека. */
    bayEyebrow: string;
    /** Позывные отсеков на метках станции. */
    bayCodes: Record<LabTrack, string>;
    /** «6 экспериментов» — чип панели отсека. */
    /** «6 песочниц» — число экспериментов на экране отсека. */
    sandboxCount: PluralForms;
    /** Пометка эксперимента в панели и на карточке отсека. */
    sandboxTag: string;
    marksTitle: string;
    hint: string;
    hintFlat: string;
    experimentsTitle: string;
    /** Отсек без песочниц. */
    empty: string;
    /** Пояснение под шапкой отсека: песочницы запускаются на станции. */
    sandboxNote: string;
    openExperiment: string;
    /** Пометка 2D рядом с примечанием отсека. */
    /** Пустой отсек: переход в другой отсек, где песочницы уже есть («там 6 песочниц …»). */
    emptyHint: { before: string; after: string };
    toBay: string;
    toStation: string;
    toProfessional: string;
    /** Экран эксперимента. */
    lab: { eyebrow: string; sandboxLabel: string; navLabel: string };
    /** Подписи воркспейса песочниц. */
    workspace: LabLabels;
  };
  /** Журнал исследователя: ранги и достижения по GDD §4–5, тексты — игровой вымысел. */
  journal: {
    rankLabel: string;
    ranks: Record<ExplorerRank, string>;
    note: string;
    percentLabel: string;
    stats: { sectors: string; cases: string; experiments: string; achievements: string };
    achievementsTitle: string;
    /** «Открыто 5 из 12»: слова вокруг чисел. */
    openedCount: { before: string; between: string };
    ranksTitle: string;
    /** Перед порогом ранга: «от 20%». */
    rankFrom: string;
    opened: string;
    locked: string;
    achievements: Record<AchievementId, { title: string; description: string }>;
    /** Скрытое достижение до открытия. */
    hiddenAchievement: { title: string; description: string };
    /** Подпись и текст косметической награды (GDD §5); у достижений без награды её нет. */
    rewardLabel: string;
    rewards: Partial<Record<AchievementId, string>>;
    /** Выбор окраски корабля из открытых. */
    paints: {
      title: string;
      lead: string;
      names: Record<ShipPaint, string>;
      selected: string;
      available: string;
      /** Перед названием достижения: «Откроется за «Полная карта»». */
      lockedBy: string;
      /** Окраска за скрытое достижение — без его названия. */
      lockedHidden: string;
    };
    reset: string;
    resetDone: string;
  };
  finale: FinaleTexts;
  /** Звук (GDD §8): переключатель в HUD и громкость в журнале. */
  sound: {
    /** Постоянное имя переключателя; состояние передаёт `aria-pressed`. */
    toggle: string;
    on: string;
    off: string;
    title: string;
    lead: string;
    channels: Record<SoundChannel, string>;
  };
  /** Ручной выбор режима графики в журнале (IA §4, manual override). */
  graphics: {
    title: string;
    lead: string;
    options: Record<RenderPreference, { name: string; hint: string }>;
    /** «Сейчас на сценах: 3D» — режим, который выберут экраны. */
    current: string;
    modes: Record<RenderMode, string>;
    /** Настройка «Киношные перелёты» (10.S9c): ролик полёта к станции вкл/выкл. */
    cinematic: { name: string; hint: string };
  };
  /** Состояния сцены (9.D3): индикатор загрузки и уведомления HUD. */
  sceneState: {
    loading: string;
    notices: Record<SceneNotice, { title: string; text: string }>;
    retry: string;
    close: string;
  };
  /** Architecture Explorer: подписи узлов описывают устройство сайта, не карьерные факты. */
  architecture: {
    note: string;
    schemaLabel: string;
    layers: Record<ArchLayer, string>;
    nodes: Record<ArchNodeId, { name: string; sub: string; text: string }>;
    status: Record<ArchStatus, string>;
    selected: string;
    path: string;
    dependsOn: string;
    usedBy: string;
    none: string;
    rendererTitle: string;
    rendererLead: string;
    contract: string;
    modes: Record<RenderMode, string>;
    notice: string;
    /** Подсказка под схемой: как открыть подробности узла. */
    hint: string;
  };
  echo: EchoTexts;
  terminal: TerminalTexts;
  /** Свободный полёт `/ship` (GDD §7); шапка экрана — в `planned.ship`. */
  ship: {
    radarTitle: string;
    hint: string;
    pilotLabel: string;
    padLabel: string;
    pad: Record<FlightControl, string>;
    dock: string;
    dockReady: string;
    toMap: string;
    courseTitle: string;
    /** Начало строки статуса, к нему добавляется название системы. */
    courseActive: string;
    arrived: string;
    freeFlight: string;
    nearest: string;
    /** Метка корабля в кадре: позывной, начало строки курса и единица расстояния. */
    tagTitle: string;
    tagCourse: string;
    distanceUnit: string;
    /** Сканер: кнопка, её подпись на перезарядке и сводки находок (GDD §7). */
    scan: {
      button: string;
      charging: string;
      eyebrow: string;
      idleTitle: string;
      idleText: string;
      /** Чип статуса у найденной системы. */
      inRange: string;
      open: string;
      toProfessional: string;
      deepSpaceTitle: string;
      deepSpaceText: string;
      emptyTitle: string;
      emptyText: string;
    };
  };
  backToGalaxy: string;
  notFound: ScreenTexts & { toProfessional: string };
};

/** Всё, что приложение получает при старте: локаль, публичный контент и тексты интерфейса. */
export type SpaceContext = {
  locale: Locale;
  content: ContentBundle;
  texts: SpaceTexts;
  /** Точка входа Professional, к ней добавляется путь раздела. */
  professionalUrl: string;
};

/** Текущее положение в Space; `currentNav` — пустая строка, если пункт навигации не выбран. */
export type SpaceNav = {
  location: ComputedRef<SpaceLocation>;
  currentNav: ComputedRef<string>;
  professionalHref: ComputedRef<string>;
};

/** Размеры блока с горизонтальной прокруткой (подмножество `HTMLElement`). */
export type ScrollBox = {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
};

/** Есть ли скрытое содержимое за левым (`start`) и правым (`end`) краем прокрутки. */
export type ScrollEdges = {
  start: boolean;
  end: boolean;
};
