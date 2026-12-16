import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import type { TabIconName } from '../routes';

export interface TabItem {
  to: string;
  label: string;
  icon: TabIconName;
  disabled?: boolean;
}

const ICON_PROPS = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

const ICONS: Record<TabIconName, ReactNode> = {
  home: (
    <svg {...ICON_PROPS}>
      <rect x="3" y="14" width="4" height="7" rx="1" />
      <rect x="10" y="9" width="4" height="12" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </svg>
  ),
  practice: (
    <svg {...ICON_PROPS}>
      <path d="M3 6h18M3 10h18M3 14h18M3 18h18" />
      <ellipse cx="12" cy="12" rx="2.4" ry="1.8" fill="currentColor" />
    </svg>
  ),
  tuner: (
    <svg {...ICON_PROPS}>
      <path d="M3 18a9 9 0 0 1 18 0" />
      <path d="M12 18l4-6" />
    </svg>
  ),
  history: (
    <svg {...ICON_PROPS}>
      <path d="M12 6C10 4.5 6.5 4 3 4.5v13c3.5-.5 7 0 9 1.5 2-1.5 5.5-2 9-1.5v-13C17.5 4 14 4.5 12 6z" />
      <path d="M12 6v13" />
    </svg>
  ),
};

const TAB_BASE = 'flex min-w-0 flex-1 flex-col items-center gap-1 pb-2 pt-[17px] text-[12px] leading-[14px]';

export function TabBar({ items }: { items: readonly TabItem[] }) {
  return (
    <nav
      aria-label="Abas"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-black/15 bg-white px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map((item) =>
        item.disabled ? (
          <span key={item.to} aria-disabled="true" className={`${TAB_BASE} font-medium text-mute opacity-40`}>
            {ICONS[item.icon]}
            {item.label}
          </span>
        ) : (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }: { isActive: boolean }) =>
              `${TAB_BASE} ${isActive ? 'font-semibold text-black' : 'font-medium text-mute'}`
            }
          >
            {ICONS[item.icon]}
            {item.label}
          </NavLink>
        ),
      )}
    </nav>
  );
}
