import { ArrowRight } from 'lucide-react';
import type { LogEvent, RouteRule } from '../types/router';
import { formatClock, formatCount } from '../lib/format';
import { FilterTag, LevelBadge, Toggle } from '../components/ui';

interface OverviewProps {
  forwardedToday: number;
  errorCount: number;
  retryCount: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  routes: RouteRule[];
  criticalEvents: LogEvent[];
  onToggleRoute: (id: string, enabled: boolean) => void;
  onOpenLogs: () => void;
  onSelectEvent: (event: LogEvent) => void;
}

interface KpiCardProps {
  label: string;
  value: string;
  note: string;
  noteItalic?: boolean;
}

function KpiCard({ label, value, note, noteItalic = false }: KpiCardProps) {
  return (
    <div className="rounded-lg border border-line bg-surface px-5 py-4 transition-colors duration-150 hover:border-line-hover">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-5">{label}</p>
      <p className="mt-2.5 font-mono text-[30px] leading-none tracking-tight text-ink tabular-nums">
        {value}
      </p>
      <p
        className={`mt-2.5 ${noteItalic ? 'font-serif text-[14px] italic text-ink-4' : 'font-mono text-[10.5px] text-ink-5'}`}
      >
        {note}
      </p>
    </div>
  );
}

export function Overview({
  forwardedToday,
  errorCount,
  retryCount,
  avgLatencyMs,
  p95LatencyMs,
  routes,
  criticalEvents,
  onToggleRoute,
  onOpenLogs,
  onSelectEvent,
}: OverviewProps) {
  const enabledRoutes = routes.filter((route) => route.enabled);
  const snapshotRoutes = [...enabledRoutes, ...routes.filter((route) => !route.enabled)].slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI row */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Key metrics">
        <KpiCard
          label="Forwarded Today"
          value={formatCount(forwardedToday)}
          note="messages relayed since 00:00"
        />
        <KpiCard
          label="Active Routes"
          value={formatCount(enabledRoutes.length)}
          note={`${routes.length - enabledRoutes.length} paused · of ${routes.length} rules`}
          noteItalic
        />
        <KpiCard
          label="Avg Latency"
          value={`${formatCount(avgLatencyMs)} ms`}
          note={`p95 ${formatCount(p95LatencyMs)} ms · end-to-end`}
        />
        <KpiCard
          label="Errors / Retries"
          value={formatCount(errorCount)}
          note={`${formatCount(retryCount)} retries this session`}
          noteItalic
        />
      </section>

      {/* Middle row: routes snapshot + critical events */}
      <section className="grid gap-6 xl:grid-cols-12">
        {/* Active routing rules */}
        <div className="overflow-hidden rounded-lg border border-line bg-surface xl:col-span-7">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-[20px] leading-none text-ink">
              Active <span className="italic text-ink-3">Routes</span>
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-5 tabular-nums">
              {enabledRoutes.length}/{routes.length} enabled
            </span>
          </div>
          <ul>
            {snapshotRoutes.map((route) => (
              <li
                key={route.id}
                className="flex items-center gap-4 border-b border-line-subtle px-5 py-3.5 transition-colors last:border-b-0 hover:bg-surface-hover"
              >
                <Toggle
                  checked={route.enabled}
                  onCheckedChange={(next) => onToggleRoute(route.id, next)}
                  label={`Toggle ${route.name}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink-2">{route.name}</p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-ink-4 tabular-nums">
                    {route.sourceChannelId} → {route.targetChannelId}
                  </p>
                </div>
                <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
                  {route.filters.map((filter) => (
                    <FilterTag key={filter} label={filter} />
                  ))}
                </div>
                <p className="shrink-0 text-right font-mono text-[12px] text-ink-3 tabular-nums">
                  {formatCount(route.forwardedToday)}
                  <span className="block text-[9.5px] uppercase tracking-[0.14em] text-ink-5">
                    today
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent critical events */}
        <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface xl:col-span-5">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-[20px] leading-none text-ink">
              Recent <span className="italic text-ink-3">Critical Events</span>
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-5 tabular-nums">
              WARN / ERROR
            </span>
          </div>
          <ul className="flex-1">
            {criticalEvents.slice(0, 5).map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onSelectEvent(event)}
                  className="flex w-full items-center gap-3 border-b border-line-subtle px-5 py-3 text-left transition-colors hover:bg-surface-hover"
                >
                  <LevelBadge level={event.level} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink-2">
                      {event.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-ink-4">
                      {event.message}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-5 tabular-nums">
                    {formatClock(event.timestamp)}
                  </span>
                </button>
              </li>
            ))}
            {criticalEvents.length === 0 && (
              <li className="px-5 py-10 text-center font-serif text-[16px] italic text-ink-4">
                No critical events in this session.
              </li>
            )}
          </ul>
          <button
            type="button"
            onClick={onOpenLogs}
            className="flex h-11 items-center justify-center gap-2 border-t border-line font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3 transition-colors hover:bg-surface-hover hover:text-ink"
          >
            Open in Event Logs
            <ArrowRight size={13} aria-hidden />
          </button>
        </div>
      </section>
    </div>
  );
}
