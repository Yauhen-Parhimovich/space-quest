/**
 * Задание миссии и его разбор. Папка отдельная от `components`: её импортирует только ленивый экран
 * миссии, и код челленджа не попадает в начальную загрузку Space.
 */
export { default as MissionChallenge } from './MissionChallenge.vue';
export { useMissionChallenge } from './useMissionChallenge.ts';
