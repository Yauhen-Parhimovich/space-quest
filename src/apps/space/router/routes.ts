import type { RouteRecordRaw } from 'vue-router';

import { LabTrack } from '@modules/content';

import { PLANNED_ROUTES, RouteName } from '../model';
import {
  ArchitectureScreen,
  GalaxyScreen,
  JournalScreen,
  MissionScreen,
  NotFoundScreen,
  PlannedScreen,
  SectorScreen,
  StationBayScreen,
  StationLabScreen,
  StationScreen,
  TerminalScreen,
} from '../screens';

/** Маршруты IA §3. Экраны маленькие, поэтому без ленивой загрузки до появления рендерера. */
export const routes: RouteRecordRaw[] = [
  { path: '/', name: RouteName.GALAXY, component: GalaxyScreen },
  { path: '/sector/:id', name: RouteName.SECTOR, component: SectorScreen, props: true },
  { path: '/mission/:id', name: RouteName.MISSION, component: MissionScreen, props: true },
  { path: '/station', name: RouteName.STATION, component: StationScreen },
  {
    path: '/station/engineering',
    name: RouteName.STATION_ENGINEERING,
    component: StationBayScreen,
    props: { track: LabTrack.ENGINEERING },
  },
  {
    path: '/station/creative',
    name: RouteName.STATION_CREATIVE,
    component: StationBayScreen,
    props: { track: LabTrack.CREATIVE },
  },
  {
    path: '/station/lab/:id',
    name: RouteName.STATION_LAB,
    component: StationLabScreen,
    props: true,
  },
  { path: '/terminal', name: RouteName.TERMINAL, component: TerminalScreen },
  { path: '/journal', name: RouteName.JOURNAL, component: JournalScreen },
  { path: '/architecture', name: RouteName.ARCHITECTURE, component: ArchitectureScreen },
  ...PLANNED_ROUTES.map(({ name, path }) => ({
    path,
    name,
    component: PlannedScreen,
    props: { screen: name },
  })),
  { path: '/:pathMatch(.*)*', name: RouteName.NOT_FOUND, component: NotFoundScreen },
];
