import { ArrowRight } from 'lucide-react';
import type { RouteRule } from '../types/router';
import { formatCount } from '../lib/format';
import { FilterTag, Toggle } from '../components/ui';

const GRID_COLUMNS = 'grid-cols-[1.35fr_1.5fr_1fr_104px_104px_96px_96px]';

interface RoutesProps {
  routes: RouteRule[];
  onToggleRoute: (id: string, enabled: boolean) => void;
}

export function Routes({ routes, onToggleRoute }: RoutesProps) {
  const enabledCount = routes.filter((route) => route.enabled).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[26px] leading-none text-ink">
            Forwarding <span className="italic text-ink-3">Rules</span>
          </h2>
          <p className="mt-1.5 font-serif text-[15px] italic text-ink-4">
            Sources, filters, and destinations — one line at a time.
          </p>
        </div>
        <p className="font-mono text-[11px] text-ink-5 tabular-nums">
          {enabledCount} of {routes.length} rules enabled
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="overflow-x-auto">
          <div className="min-w-[860px]">
            <div
              className={`grid ${GRID_COLUMNS} items-center gap-3 border-b border-line bg-surface-alt px-5 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-ink-5`}
            >
              <span>Rule</span>
              <span>Source → Target</span>
              <span>Filters</span>
              <span className="text-right">Today</span>
              <span className="text-right">Total</span>
              <span className="text-right">Avg Latency</span>
              <span className="text-right">Status</span>
            </div>

            {routes.map((route) => (
              <div
                key={route.id}
                className={`grid ${GRID_COLUMNS} h-[64px] items-center gap-3 border-b border-line-subtle px-5 transition-colors last:border-b-0 hover:bg-surface-hover ${
                  route.enabled ? '' : 'opacity-60'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-ink-2">{route.name}</p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-5">
                    {route.id}
                  </p>
                </div>

                <p className="flex min-w-0 items-center gap-1.5 font-mono text-[12px] text-ink-3 tabular-nums">
                  <span className="truncate">{route.sourceChannelId}</span>
                  <ArrowRight size={12} className="shrink-0 text-ink-5" aria-hidden />
                  <span className="truncate">{route.targetChannelId}</span>
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  {route.filters.map((filter) => (
                    <FilterTag key={filter} label={filter} />
                  ))}
                </div>

                <p className="text-right font-mono text-[12.5px] text-ink-2 tabular-nums">
                  {formatCount(route.forwardedToday)}
                </p>
                <p className="text-right font-mono text-[12.5px] text-ink-4 tabular-nums">
                  {formatCount(route.totalForwarded)}
                </p>
                <p className="text-right font-mono text-[12.5px] text-ink-4 tabular-nums">
                  {route.avgLatencyMs} ms
                </p>

                <div className="flex items-center justify-end gap-2">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                      route.enabled ? 'text-ink-3' : 'text-ink-5'
                    }`}
                  >
                    {route.enabled ? 'On' : 'Off'}
                  </span>
                  <Toggle
                    checked={route.enabled}
                    onCheckedChange={(next) => onToggleRoute(route.id, next)}
                    label={`${route.enabled ? 'Disable' : 'Enable'} ${route.name}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="font-mono text-[10px] text-ink-5">
        Toggles apply immediately to the Routing Engine session.
      </p>
    </div>
  );
}
