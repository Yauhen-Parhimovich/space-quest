import type { RouteRecordRaw } from 'vue-router';

import { LabTrack } from '@modules/content';

import { FINALE_PATH } from '../finale';
import { RouteName } from '../model';
import { getSectorPath, STATION_PATH, STATION_SECTOR_ID } from '../scene';
import { GalaxyScreen, NotFoundScreen } from '../screens';

/**
 * Ленивые экраны: у каждого свой чанк, главный бандл несёт только карту галактики и 404.
 * Импорт идёт напрямую к файлу, а не через `screens/index.ts`: баррель склеил бы все экраны в один чанк.
 */
const screenLoaders = {
  architecture: () => import('../screens/ArchitectureScreen.vue'),
  finale: () => import('../screens/FinaleScreen.vue'),
  journal: () => import('../screens/JournalScreen.vue'),
  mission: () => import('../screens/MissionScreen.vue'),
  sector: () => import('../screens/SectorScreen.vue'),
  ship: () => import('../screens/ShipScreen.vue'),
  stationBay: () => import('../screens/StationBayScreen.vue'),
  stationLab: () => import('../screens/StationLabScreen.vue'),
  station: () => import('../screens/StationScreen.vue'),
  terminal: () => import('../screens/TerminalScreen.vue'),
};

/** Грузит все чанки экранов; тестам нужно, чтобы переходы не ждали динамический импорт. */
export async function loadScreens(): Promise<void> {
  const results = await Promise.allSettled(Object.values(screenLoaders).map((load) => load()));

  for (const result of results) {
    if (result.status === 'rejected') {
      // Сеть могла упасть: экран загрузится при переходе, предзагрузка — только ускорение.
      console.warn('Space screen prefetch failed', result.reason);
    }
  }
}

function startPrefetch(): void {
  void loadScreens();
}

/** Подгружает чанки экранов в фоне, пока игрок смотрит на карту, чтобы переходы не ждали сеть. */
export function prefetchScreens(): void {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(startPrefetch);
  } else {
    setTimeout(startPrefetch, 2000);
  }
}

/** Маршруты IA §3. */
export const routes: RouteRecordRaw[] = [
  { path: '/', name: RouteName.GALAXY, component: GalaxyScreen },
  // Один экран для Asterion (9.D2.5): сектор станции ведёт на экран станции.
  { path: getSectorPath(STATION_SECTOR_ID), redirect: STATION_PATH },
  { path: '/sector/:id', name: RouteName.SECTOR, component: screenLoaders.sector, props: true },
  { path: '/mission/:id', name: RouteName.MISSION, component: screenLoaders.mission, props: true },
  { path: '/station', name: RouteName.STATION, component: screenLoaders.station },
  {
    path: '/station/engineering',
    name: RouteName.STATION_ENGINEERING,
    component: screenLoaders.stationBay,
    props: { track: LabTrack.ENGINEERING },
  },
  {
    path: '/station/creative',
    name: RouteName.STATION_CREATIVE,
    component: screenLoaders.stationBay,
    props: { track: LabTrack.CREATIVE },
  },
  {
    path: '/station/lab/:id',
    name: RouteName.STATION_LAB,
    component: screenLoaders.stationLab,
    props: true,
  },
  { path: '/terminal', name: RouteName.TERMINAL, component: screenLoaders.terminal },
  { path: '/journal', name: RouteName.JOURNAL, component: screenLoaders.journal },
  { path: FINALE_PATH, name: RouteName.SUMMARY, component: screenLoaders.finale },
  { path: '/architecture', name: RouteName.ARCHITECTURE, component: screenLoaders.architecture },
  { path: '/ship', name: RouteName.SHIP, component: screenLoaders.ship },
  { path: '/:pathMatch(.*)*', name: RouteName.NOT_FOUND, component: NotFoundScreen },
];
