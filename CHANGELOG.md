# Changelog

Формат — [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), версии — [SemVer](https://semver.org/lang/ru/).

## [0.2.0] — 2026-11-29

Раздел «Лаборатория» в Professional: работающие инженерные песочницы.

### Added

- `/lab` — каталог экспериментов с фильтром по статусу (в query), `/lab/:slug` — рабочее пространство эксперимента с вкладками кода и истории.
- Движок лаборатории (`@modules/lab`): сессия эксперимента, контролы, Vue-workspace.
- Песочницы кейсов: Dynamic Form Engine (многошаговая форма плана с лимитами ресурсов) и API Adapter Studio (контракты v1/v2, семантический дрейф).
- Песочницы L01–L09: Contract Drift (блокирующий и диагностический режимы), Async Race (latest-wins и AbortController), Mapper Round-trip (fixture и round-trip проверки), URL State Explorer (типизированный query и история), Framework-agnostic UI (custom element `<dq-rating>` в Vue- и vanilla-хостах), Matrix Invariant Editor (ошибки до ячеек, граничные тесты).

### Fixed

- Деплой на Vercel: закреплён пресет Nitro `static`, чтобы сборка попадала в `.output/public`.

## [0.1.0] — 2026-11-29

Первый публичный релиз: Professional Portfolio (RU / EN).

### Added

- Страницы портфолио: главная, каталог проектов с фильтрами и поиском, кейсы с тремя слоями (Brief / Engineering / Explore) и deep-link, карта компетенций, хронология опыта, About, Resume (print-CSS и PDF), Contact.
- Контент из типизированных YAML-источников с валидацией схем, ссылочной целостностью и релизным гейтом (`content:release`); статусы публикации с бейджами.
- UI kit на дизайн-токенах: 15 компонентов, Storybook, визуальные и a11y-тесты.
- Качество: Lighthouse CI (mobile), проверка WCAG 2.2 AA во всех маршрутах, e2e-сценарии ключевых пользователей, OG-карточки, бюджет размера бандла.
- Деплой на Vercel (`vercel.json`): статическая сборка, security-заголовки, долгий кэш ассетов.

### Changed

- Личные проекты опубликованы со статусом «В разработке» до подтверждения стека и статуса.
- Ссылки в Universe скрыты флагом `universeEnabled`, пока она не готова.
