import { IconHome, IconSettings, IconTimelineEvent } from '@tabler/icons-react';
import HomeRoute from './Home.tsx';
import SettingsRoute from './Settings.tsx';
import NotFoundRoute from './NotFound.tsx';
import type { ComponentType } from 'react';
import type { Icon } from '@tabler/icons-react';
import Timeline from './Timeline.tsx';

export type RouteConfig = {
  path: string;
  element: ComponentType;
  label?: string;
  icon?: Icon;
  showInNav?: boolean;
};

export const routes: RouteConfig[] = [
  {
    path: '/',
    element: HomeRoute,
    label: 'Home',
    icon: IconHome,
    showInNav: true,
  },
  {
    path: '/Timeline',
    element: Timeline,
    label: 'Timeline',
    icon: IconTimelineEvent,
    showInNav: true,
  },
  {
    path: '/settings',
    element: SettingsRoute,
    label: 'Settings',
    icon: IconSettings,
    showInNav: true,
  },
  {
    path: '*',
    element: NotFoundRoute,
  },
];
