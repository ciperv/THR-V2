import { useEffect, useState } from 'react';
import { LayoutGrid, RadioTower, Route, ScrollText, Settings2, TriangleAlert } from 'lucide-react';
import type { RouterTab } from '../types/router';
import { formatCount } from '../lib/format';

interface NavItem {
  id: RouterTab;
  label: string;
  icon: typeof LayoutGrid;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'logs', label: 'Event Logs', icon: ScrollText },
  { id: 'routes', label: 'Routes', icon: Route },
  { id: 'channels', label: 'Channels', icon: RadioTower },
  { id: 'settings', label: 'Settings', icon: Settings2 },
];

const pad = (value: number): string => String(value).padStart(2, '0');

function useSessionUptime(): string {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
}

interface SidebarProps {
  activeTab: RouterTab;
  onSelectTab: (tab: RouterTab) => void;
  errorCount: number;
  enabledRouteCount: number;
  totalRouteCount: number;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  errorCount,
  enabledRouteCount,
  totalRouteCount,
}: SidebarProps) {
  const uptime = useSessionUptime();

  return (
    <aside className="sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col border-r border-line bg-surface lg:flex">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-line px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center border border-ink bg-oled font-mono text-[13px] font-bold tracking-widest text-ink">
          [ TR ]
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[15px] font-semibold tracking-tight text-ink">
            TelegramHubRouter
          </p>
          <p className="font-serif text-[14px] italic leading-snug text-ink-4">
            Routing Engine v2
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Primary">
        <p className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-5">
          Console
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex h-10 items-center gap-3 rounded-md px-3 text-left text-[13px] transition-colors duration-150 ${
                isActive
                  ? 'bg-select font-medium text-ink'
                  : 'text-ink-4 hover:bg-surface-hover hover:text-ink-2'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 bg-ink" />
              )}
              <Icon
                size={16}
                strokeWidth={1.5}
                className={isActive ? 'text-ink' : 'text-ink-5 group-hover:text-ink-3'}
                aria-hidden
              />
              <span className="flex-1">{item.label}</span>
              {item.id === 'logs' && errorCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-[3px] bg-ink px-1.5 py-[2px] font-mono text-[10px] font-bold leading-none text-surface-alt tabular-nums">
                  <TriangleAlert size={9} strokeWidth={3} aria-hidden />
                  {formatCount(errorCount)}
                </span>
              )}
              {item.id === 'routes' && (
                <span className="font-mono text-[10px] tracking-wide text-ink-5 tabular-nums">
                  {enabledRouteCount}/{totalRouteCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Session readout */}
      <div className="mt-auto border-t border-line px-5 py-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-5">
            Session
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />
            Live
          </span>
        </div>
        <p className="mt-2 font-mono text-[12px] text-ink-3 tabular-nums">
          UPTIME {uptime}
        </p>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-ink-5">
          hub-router-prod-01 · MTProto · 8 sessions
        </p>
      </div>
    </aside>
  );
}
