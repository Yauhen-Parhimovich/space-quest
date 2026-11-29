import type { Locale } from '@modules/content';

import type { UniverseTexts } from './universe.types.ts';

/** Тексты интерфейса Universe. Описывают устройство сайта (IA §3), а не карьерные факты. */
export const UNIVERSE_TEXTS: Record<Locale, UniverseTexts> = {
  ru: {
    skipLink: 'Перейти к содержимому',
    brandName: 'Dev Quest',
    brandSub: 'Universe · 2.0',
    navLabel: 'Навигация по вселенной',
    mode: 'Universe',
    professional: 'Professional',
    nav: {
      galaxy: 'Галактика',
      station: 'Станция',
      terminal: 'Терминал',
      journal: 'Журнал',
      ship: 'Корабль',
      architecture: 'Архитектура',
    },
    trail: {
      galaxy: 'Galaxy map',
      sector: 'Sector',
      mission: 'Mission',
      station: 'Research station',
      'station-engineering': 'Engineering lab',
      'station-creative': 'Creative playground',
      terminal: 'Terminal',
      journal: 'Journal',
      ship: 'Free flight',
      architecture: 'Architecture',
      'not-found': 'Lost signal',
    },
    galaxy: {
      eyebrow: 'Navigation / Research / Discovery',
      title: 'Карта галактики',
      lead: 'Каждая система раскрывает одну сторону инженерного опыта. Основные сведения доступны сразу, без полёта и 3D.',
      sectorsTitle: 'Навигация по системам',
      sectorEyebrow: 'Sector',
    },
    sector: {
      eyebrow: 'Discovery / Sector',
      toProfessional: 'Открыть раздел в Professional',
      gameOnly: 'Игровой сектор: профессиональных материалов здесь нет, ничего важного не скрыто.',
    },
    mission: {
      eyebrow: 'Mission report',
      toProfessional: 'Открыть кейс в Professional',
    },
    planned: {
      station: {
        eyebrow: 'Asterion / Research complex',
        title: 'Исследовательская станция',
        lead: 'Два отсека — инженерная лаборатория и творческие эксперименты — с запуском песочниц.',
      },
      'station-engineering': {
        eyebrow: 'Asterion / Engineering lab',
        title: 'Инженерная лаборатория',
        lead: 'Типизированные адаптеры, формы, состояние и графы зависимостей.',
      },
      'station-creative': {
        eyebrow: 'Asterion / Creative playground',
        title: 'Творческая площадка',
        lead: 'Шейдеры, физика, процедурная генерация и motion — запланированные эксперименты.',
      },
      terminal: {
        eyebrow: 'Command center',
        title: 'Терминал',
        lead: 'Альтернативная навигация командами из белого списка; у каждой команды есть обычная кнопка.',
      },
      journal: {
        eyebrow: 'Personal log',
        title: 'Журнал исследователя',
        lead: 'Ранг, процент исследования и открытия посетителя. Хранится только в этом браузере.',
      },
      ship: {
        eyebrow: 'Free flight / Optional',
        title: 'Свободный полёт',
        lead: 'Необязательный режим полёта и сканирования; весь контент доступен и без него.',
      },
      architecture: {
        eyebrow: 'System documentation',
        title: 'Архитектура Dev Quest',
        lead: 'Интерактивная схема границ приложений, общего контента и сменного рендерера.',
      },
    },
    plannedStatus: 'Экран строится. Пока можно вернуться к карте или открыть Professional.',
    backToGalaxy: 'К карте галактики',
    notFound: {
      eyebrow: 'Lost signal',
      title: 'Здесь пусто',
      lead: 'Такой точки на карте нет. Вернитесь к галактике или откройте Professional.',
      toProfessional: 'Открыть Professional',
    },
  },
  en: {
    skipLink: 'Skip to content',
    brandName: 'Dev Quest',
    brandSub: 'Universe · 2.0',
    navLabel: 'Universe navigation',
    mode: 'Universe',
    professional: 'Professional',
    nav: {
      galaxy: 'Galaxy',
      station: 'Station',
      terminal: 'Terminal',
      journal: 'Journal',
      ship: 'Ship',
      architecture: 'Architecture',
    },
    trail: {
      galaxy: 'Galaxy map',
      sector: 'Sector',
      mission: 'Mission',
      station: 'Research station',
      'station-engineering': 'Engineering lab',
      'station-creative': 'Creative playground',
      terminal: 'Terminal',
      journal: 'Journal',
      ship: 'Free flight',
      architecture: 'Architecture',
      'not-found': 'Lost signal',
    },
    galaxy: {
      eyebrow: 'Navigation / Research / Discovery',
      title: 'Galaxy map',
      lead: 'Each system reveals one side of the engineering experience. The essentials are available right away, without flight or 3D.',
      sectorsTitle: 'Systems',
      sectorEyebrow: 'Sector',
    },
    sector: {
      eyebrow: 'Discovery / Sector',
      toProfessional: 'Open the section in Professional',
      gameOnly:
        'A game-only sector: there is no professional material here and nothing important is hidden.',
    },
    mission: {
      eyebrow: 'Mission report',
      toProfessional: 'Open the case in Professional',
    },
    planned: {
      station: {
        eyebrow: 'Asterion / Research complex',
        title: 'Research station',
        lead: 'Two wings — the engineering lab and creative experiments — with runnable sandboxes.',
      },
      'station-engineering': {
        eyebrow: 'Asterion / Engineering lab',
        title: 'Engineering lab',
        lead: 'Typed adapters, forms, state and dependency graphs.',
      },
      'station-creative': {
        eyebrow: 'Asterion / Creative playground',
        title: 'Creative playground',
        lead: 'Shaders, physics, procedural generation and motion — planned experiments.',
      },
      terminal: {
        eyebrow: 'Command center',
        title: 'Terminal',
        lead: 'Alternative navigation with allow-listed commands; every command has a regular button.',
      },
      journal: {
        eyebrow: 'Personal log',
        title: 'Explorer journal',
        lead: 'Rank, exploration progress and discoveries of the visitor. Stored in this browser only.',
      },
      ship: {
        eyebrow: 'Free flight / Optional',
        title: 'Free flight',
        lead: 'An optional flight and scanning mode; all content is available without it.',
      },
      architecture: {
        eyebrow: 'System documentation',
        title: 'Dev Quest architecture',
        lead: 'An interactive map of app boundaries, shared content and the replaceable renderer.',
      },
    },
    plannedStatus: 'This screen is under construction. Go back to the map or open Professional.',
    backToGalaxy: 'Back to the galaxy map',
    notFound: {
      eyebrow: 'Lost signal',
      title: 'Nothing here',
      lead: 'There is no such point on the map. Go back to the galaxy or open Professional.',
      toProfessional: 'Open Professional',
    },
  },
};
