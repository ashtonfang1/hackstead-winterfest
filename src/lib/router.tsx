import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

/* A tiny history router. Each screen has a real URL, the back button works,
   and links use <a href> so they can be opened in a new tab. */

export type RouteName =
  | 'welcome'
  | 'overview'
  | 'situation'
  | 'prepare'
  | 'plan'
  | 'household'
  | 'kit'
  | 'homecheck'
  | 'countdown'
  | 'clock'
  | 'during'
  | 'night'
  | 'network'
  | 'tree'
  | 'guides'
  | 'guide'
  | 'brief'
  | 'fridge'
  | 'log'
  | 'settings'
  | 'notfound';

export interface Route {
  name: RouteName;
  path: string;
  slug?: string;
}

export const TITLES: Record<RouteName, string> = {
  welcome: 'Welcome',
  overview: 'Today',
  situation: 'Storm',
  prepare: 'Prepare',
  plan: 'Plan and risk',
  household: 'Household profile',
  kit: 'Emergency kit',
  homecheck: 'Home winter check',
  countdown: 'Storm countdown',
  clock: 'Cold clock',
  during: 'During an outage',
  night: '2 A.M. mode',
  network: 'Neighbour network',
  tree: 'Call tree and sweep',
  guides: 'Safety guides',
  guide: 'Guide',
  brief: 'Hand-off brief',
  fridge: 'Fridge card',
  log: 'Incident log',
  settings: 'Settings',
  notfound: 'Not found',
};

const TABLE: [string, RouteName][] = [
  ['/welcome', 'welcome'],
  ['/', 'overview'],
  ['/situation', 'situation'],
  ['/prepare', 'prepare'],
  ['/plan', 'plan'],
  ['/plan/household', 'household'],
  ['/prepare/kit', 'kit'],
  ['/prepare/home', 'homecheck'],
  ['/prepare/countdown', 'countdown'],
  ['/clock', 'clock'],
  ['/during', 'during'],
  ['/night', 'night'],
  ['/network', 'network'],
  ['/network/call-tree', 'tree'],
  ['/guides', 'guides'],
  ['/brief', 'brief'],
  ['/brief/card', 'fridge'],
  ['/log', 'log'],
  ['/settings', 'settings'],
];

export function parsePath(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const hit = TABLE.find(([path]) => path === clean);
  if (hit) return { name: hit[1], path: clean };
  if (clean.startsWith('/guides/')) {
    const slug = clean.slice('/guides/'.length);
    if (slug && !slug.includes('/')) return { name: 'guide', path: clean, slug };
  }
  return { name: 'notfound', path: clean };
}

export function currentPath() {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parsePath(currentPath()));

  useEffect(() => {
    const sync = () => setRoute(parsePath(currentPath()));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return route;
}

export function navigate(to: string, options?: { replace?: boolean }) {
  if (typeof window === 'undefined') return;
  const target = to.startsWith('/') ? to : `/${to}`;
  const from = currentPath().replace(/\/+$/, '') || '/';
  const clean = target.replace(/\/+$/, '') || '/';
  if (from === clean) {
    window.scrollTo(0, 0);
    return;
  }
  if (options?.replace) window.history.replaceState({}, '', clean);
  else window.history.pushState({}, '', clean);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
