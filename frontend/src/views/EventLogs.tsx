import { ChevronDown, Eraser } from 'lucide-react';
import type { FilterLevel, LogEvent, LogLevel, LogModule, ModuleFilter } from '../types/router';
import { formatClock, formatCount } from '../lib/format';
import { LevelBadge } from '../components/ui';

const LEVELS: FilterLevel[] = ['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'];
const MODULES: ModuleFilter[] = ['ALL', 'Router', 'WTelegram', 'Forwarder', 'Filter', 'System'];

const GRID_COLUMNS = 'grid-cols-[104px_78px_104px_minmax(220px,1fr)_76px]';

interface EventLogsProps {
  events: LogEvent[];
  totalCount: number;
  levelFilter: FilterLevel;
  onLevelFilterChange: (level: FilterLevel) => void;
  moduleFilter: ModuleFilter;
  onModuleFilterChange: (module: ModuleFilter) => void;
  onClearFilters: () => void;
  query: string;
  selectedId: string | null;
  onSelectEvent: (event: LogEvent) => void;
  live: boolean;
}

function moduleLabel(module: ModuleFilter): string {
  return module === 'ALL' ? 'All Modules' : module;
}

export function EventLogs({
  events,
  totalCount,
  levelFilter,
  onLevelFilterChange,
  moduleFilter,
  onModuleFilterChange,
  onClearFilters,
  query,
  selectedId,
  onSelectEvent,
  live,
}: EventLogsProps) {
  const hasActiveFilters = levelFilter !== 'ALL' || moduleFilter !== 'ALL' || query.trim() !== '';

  return (
    <div className="flex flex-col gap-4">
      {/* Intro */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[26px] leading-none text-ink">
            Event <span className="italic text-ink-3">Stream</span>
          </h2>
          <p className="mt-1.5 font-serif text-[15px] italic text-ink-4">
            Every routing decision, frame by frame.
          </p>
        </div>
        <p className="font-mono text-[11px] text-ink-5 tabular-nums">
          {formatCount(events.length)} of {formatCount(totalCount)} events
          {live && <span className="ml-2 text-ink-3">· streaming</span>}
        </p>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by level">
          {LEVELS.map((level) => {
            const isActive = levelFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onLevelFilterChange(level)}
                aria-pressed={isActive}
                className={`h-8 rounded-full border px-3.5 font-mono text-[11px] tracking-[0.08em] transition-colors duration-150 ${
                  isActive
                    ? 'border-ink bg-ink font-bold text-surface-alt'
                    : 'border-line-chip bg-transparent text-ink-4 hover:border-line-hover hover:text-ink-2'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <select
            value={moduleFilter}
            onChange={(event) => onModuleFilterChange(event.target.value as ModuleFilter)}
            aria-label="Filter by module"
            className="h-8 appearance-none rounded-md border border-line-chip bg-surface pl-3 pr-9 font-mono text-[11.5px] text-ink-2 focus:border-line-hover focus:outline-none"
          >
            {MODULES.map((module) => (
              <option key={module} value={module}>
                {moduleLabel(module)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-5"
            aria-hidden
          />
        </div>

        <button
          type="button"
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-chip px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-4 transition-colors enabled:hover:border-line-hover enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Eraser size={12} aria-hidden />
          Clear
        </button>

        {query.trim() !== '' && (
          <span className="font-mono text-[11px] text-ink-4">
            Search: <span className="text-ink-2">“{query.trim()}”</span>
          </span>
        )}
      </div>

      {/* Event stream table */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="overflow-x-auto">
          <div className="min-w-[680px]">
            {/* Header */}
            <div
              className={`grid ${GRID_COLUMNS} items-center gap-3 border-b border-line bg-surface-alt px-4 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-ink-5`}
            >
              <span>Timestamp</span>
              <span>Level</span>
              <span>Module</span>
              <span>Event / Route</span>
              <span className="text-right">Latency</span>
            </div>

            {/* Rows */}
            {events.length > 0 ? (
              events.map((event, index) => {
                const isSelected = selectedId === event.id;
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onSelectEvent(event)}
                    aria-label={`Inspect event ${event.id}: ${event.title}`}
                    className={`relative grid ${GRID_COLUMNS} h-[56px] w-full items-center gap-3 border-b border-line-subtle px-4 text-left transition-colors last:border-b-0 hover:bg-surface-hover ${
                      isSelected ? 'bg-select' : ''
                    } ${index === 0 ? 'log-enter' : ''}`}
                  >
                    {isSelected && (
                      <span className="absolute inset-y-0 left-0 w-[2px] bg-ink" aria-hidden />
                    )}
                    <span className="font-mono text-[12px] text-ink-4 tabular-nums">
                      {formatClock(event.timestamp)}
                    </span>
                    <span>
                      <LevelBadge level={event.level} />
                    </span>
                    <span className="truncate text-[12.5px] text-ink-3">{event.module}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium leading-tight text-ink-2">
                        {event.message}
                      </span>
                      {event.detail ? (
                        <span className="mt-0.5 block truncate font-serif text-[13.5px] italic leading-tight text-ink-4">
                          {event.detail}
                        </span>
                      ) : (
                        <span className="mt-0.5 block truncate font-mono text-[10px] leading-tight text-ink-5 tabular-nums">
                          {event.id}
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-right font-mono text-[12px] tabular-nums ${
                        event.latencyMs !== undefined ? 'text-ink-3' : 'text-ink-5'
                      }`}
                    >
                      {event.latencyMs !== undefined ? `${event.latencyMs} ms` : '—'}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="px-6 py-16 text-center">
                <p className="font-serif text-[20px] italic text-ink-3">
                  No events match the current filters.
                </p>
                <p className="mt-2 font-mono text-[11px] text-ink-5">
                  Try a different level, module, or search term.
                </p>
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="mt-5 inline-flex h-9 items-center rounded-md bg-ink px-4 text-[12.5px] font-medium text-surface-alt transition-opacity hover:opacity-85"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="font-mono text-[10px] text-ink-5">
        Click any row to inspect the full event ·{' '}
        <span className="text-ink-3">/</span> to search ·{' '}
        <span className="text-ink-3">Esc</span> clears the search
      </p>
    </div>
  );
}

export type { LogLevel, LogModule };
