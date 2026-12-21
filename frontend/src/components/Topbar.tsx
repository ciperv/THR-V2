import type { RefObject } from 'react';
import { Download, Search, TriangleAlert } from 'lucide-react';
import type { RouterTab } from '../types/router';
import { formatCount } from '../lib/format';

export interface TabTitle {
  lead: string;
  italic: string;
}

export const TAB_TITLES: Record<RouterTab, TabTitle> = {
  overview: { lead: 'Engine', italic: 'Overview' },
  logs: { lead: 'Logs', italic: 'Explorer' },
  routes: { lead: 'Active', italic: 'Routes' },
  channels: { lead: 'Connected', italic: 'Channels' },
  settings: { lead: 'Router', italic: 'Settings' },
};

const MOBILE_NAV: Array<{ id: RouterTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'logs', label: 'Event Logs' },
  { id: 'routes', label: 'Routes' },
  { id: 'channels', label: 'Channels' },
  { id: 'settings', label: 'Settings' },
];

interface TopbarProps {
  title: TabTitle;
  query: string;
  onQueryChange: (value: string) => void;
  searchRef: RefObject<HTMLInputElement>;
  live: boolean;
  onToggleLive: () => void;
  onExport: () => void;
  errorCount: number;
  activeTab: RouterTab;
  onSelectTab: (tab: RouterTab) => void;
}

export function Topbar({
  title,
  query,
  onQueryChange,
  searchRef,
  live,
  onToggleLive,
  onExport,
  errorCount,
  activeTab,
  onSelectTab,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-oled/90 backdrop-blur-sm">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Title + status */}
        <div className="flex min-w-0 items-center gap-4">
          <h1 className="truncate font-serif text-[26px] leading-none tracking-tight text-ink">
            {title.lead} <span className="italic text-ink-2">{title.italic}</span>
          </h1>
          <span className="hidden items-center gap-2 rounded-full border border-line-chip px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3 md:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ink" />
            </span>
            Engine: Running
          </span>
        </div>

        <div className="flex-1" />

        {/* Search */}
        <div className="relative hidden w-full max-w-[340px] sm:block">
          <Search
            size={14}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-5"
            aria-hidden
          />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                onQueryChange('');
                event.currentTarget.blur();
              }
            }}
            placeholder="Search logs, IDs, channels..."
            aria-label="Search logs, IDs and channels"
            className="h-9 w-full rounded-md border border-line bg-surface pl-9 pr-10 text-[13px] text-ink placeholder:text-ink-5 focus:border-line-hover focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-[4px] border border-line-chip bg-surface-hover font-mono text-[10px] text-ink-4">
            /
          </kbd>
        </div>

        {/* Error counter */}
        <div
          className="hidden items-center gap-1.5 font-mono text-[12px] text-ink-3 tabular-nums md:flex"
          title="Session errors"
        >
          <TriangleAlert size={14} strokeWidth={1.5} className="text-ink-3" aria-hidden />
          <span>{formatCount(errorCount)}</span>
        </div>

        {/* Live toggle */}
        <button
          type="button"
          onClick={onToggleLive}
          aria-pressed={live}
          className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-150 ${
            live
              ? 'border-line-chip bg-select text-ink hover:border-line-hover'
              : 'border-line bg-transparent text-ink-4 hover:border-line-hover hover:text-ink-3'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-ink' : 'bg-ink-5'}`} />
          Live Stream: {live ? 'ON' : 'OFF'}
        </button>

        {/* Export */}
        <button
          type="button"
          onClick={onExport}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-ink px-3.5 text-[13px] font-medium text-surface-alt transition-opacity duration-150 hover:opacity-85"
        >
          <Download size={14} strokeWidth={2} aria-hidden />
          <span className="hidden sm:inline">Export JSON</span>
        </button>
      </div>

      {/* Mobile navigation */}
      <nav
        className="flex gap-1 overflow-x-auto px-4 pb-3 lg:hidden"
        aria-label="Primary mobile"
      >
        {MOBILE_NAV.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
                isActive
                  ? 'border-ink bg-ink font-medium text-surface-alt'
                  : 'border-line-chip text-ink-4 hover:text-ink-2'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
