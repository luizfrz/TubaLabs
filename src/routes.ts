export const ROUTES = {
  home: '/',
  reading: '/leitura',
  guidedScale: '/escala',
  embouchure: '/embocadura',
  tuner: '/afinador',
  fingerings: '/dedilhados',
  history: '/historia',
  progress: '/progresso',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export const IMPLEMENTED_ROUTES: readonly RoutePath[] = [
  ROUTES.reading,
  ROUTES.guidedScale,
  ROUTES.embouchure,
  ROUTES.fingerings,
  ROUTES.progress,
];

export const isImplemented = (path: RoutePath): boolean => IMPLEMENTED_ROUTES.includes(path);

export type TabIconName = 'home' | 'practice' | 'tuner' | 'history';

export const MOBILE_TABS: readonly { to: RoutePath; label: string; icon: TabIconName }[] = [
  { to: ROUTES.home, label: 'Início', icon: 'home' },
  { to: ROUTES.reading, label: 'Praticar', icon: 'practice' },
  { to: ROUTES.tuner, label: 'Afinador', icon: 'tuner' },
  { to: ROUTES.history, label: 'História', icon: 'history' },
];
