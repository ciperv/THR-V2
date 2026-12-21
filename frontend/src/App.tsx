import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  FilterLevel,
  LogEvent,
  ModuleFilter,
  RouterSettings,
  RouterTab,
  SessionStats,
} from './types/router';
import {
  buildInitialLogs,
  createLiveLogEvent,
  seedChannels,
  seedRoutes,
  seedSettings,
} from './lib/data';
import { formatCount } from './lib/format';
import { Sidebar } from './components/Sidebar';
import { EventInspector } from './components/EventInspector';
import { TAB_TITLES, Topbar } from './components/Topbar';
import { Overview } from './views/Overview';
import { EventLogs } from './views/EventLogs';
import { Routes } from './views/Routes';
import { Channels } from './views/Channels';
import { Settings } from './views/Settings';

const MAX_BUFFERED_LOGS = 240;

export default function App() {
  const [activeTab, setActiveTab] = useState<RouterTab>('logs');
  const [live, setLive] = useState(true);
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<FilterLevel>('ALL');
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>('ALL');
  const [seedLogs] = useState<LogEvent[]>(() => buildInitialLogs());
  const [logs, setLogs] = useState<LogEvent[]>(seedLogs);
  const [routes, setRoutes] = useState(seedRoutes);
  const [settings, setSettings] = useState<RouterSettings>(seedSettings);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stats, setStats] = useState<SessionStats>(() => ({
    forwardedToday: seedRoutes.reduce((sum, route) => sum + route.forwardedToday, 0),
    errors: seedLogs.filter((event) => event.level === 'ERROR').length,
    retries: seedLogs.filter((event) => (event.retryAttempt ?? 0) > 0).length,
  }));

  const searchRef = useRef<HTMLInputElement>(null);

  /* ---------- derived data ---------- */

  const filteredLogs = useMemo<LogEvent[]>(() => {
    const needle = query.trim().toLowerCase();
    return logs.filter((event) => {
      if (levelFilter !== 'ALL' && event.level !== levelFilter) return false;
      if (moduleFilter !== 'ALL' && event.module !== moduleFilter) return false;
      if (needle === '') return true;
      const haystack = [
        event.id,
        event.title,
        event.message,
        event.detail ?? '',
        event.module,
        event.level,
        event.sourceChannelId ?? '',
        event.targetChannelId ?? '',
        event.messageId !== undefined ? String(event.messageId) : '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [logs, levelFilter, moduleFilter, query]);

  const criticalEvents = useMemo(
    () => logs.filter((event) => event.level === 'WARN' || event.level === 'ERROR'),
    [logs],
  );

  const { avgLatencyMs, p95LatencyMs } = useMemo(() => {
    const samples = logs
      .map((event) => event.latencyMs)
      .filter((value): value is number => value !== undefined)
      .sort((a, b) => a - b);
    if (samples.length === 0) return { avgLatencyMs: 0, p95LatencyMs: 0 };
    const avg = Math.round(samples.reduce((sum, value) => sum + value, 0) / samples.length);
    const p95 = samples[Math.max(0, Math.ceil(samples.length * 0.95) - 1)];
    return { avgLatencyMs: avg, p95LatencyMs: p95 };
  }, [logs]);

  const selectedEvent = useMemo(
    () => logs.find((event) => event.id === selectedId) ?? null,
    [logs, selectedId],
  );

  const enabledRouteCount = routes.filter((route) => route.enabled).length;

  /* ---------- live simulation ---------- */

  useEffect(() => {
    if (!live) return;

    let cancelled = false;
    let timer: number | undefined;

    const tick = (): void => {
      if (cancelled) return;
      const event = createLiveLogEvent();
      setLogs((prev) => [event, ...prev].slice(0, MAX_BUFFERED_LOGS));
      setStats((prev) => ({
        forwardedToday:
          prev.forwardedToday +
          (event.level === 'INFO' && event.title === 'Message Forwarded' ? 1 : 0),
        errors: prev.errors + (event.level === 'ERROR' ? 1 : 0),
        retries: prev.retries + ((event.retryAttempt ?? 0) > 0 ? 1 : 0),
      }));
      if (
        event.level === 'INFO' &&
        event.title === 'Message Forwarded' &&
        event.sourceChannelId &&
        event.targetChannelId
      ) {
        setRoutes((prev) =>
          prev.map((route) =>
            route.sourceChannelId === event.sourceChannelId &&
            route.targetChannelId === event.targetChannelId
              ? { ...route, forwardedToday: route.forwardedToday + 1 }
              : route,
          ),
        );
      }
      schedule();
    };

    const schedule = (): void => {
      timer = window.setTimeout(tick, 3000 + Math.random() * 3000);
    };

    schedule();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [live]);

  /* ---------- keyboard ---------- */

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable === true;

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === 'Escape') {
        if (selectedId !== null) {
          setSelectedId(null);
        } else if (document.activeElement === searchRef.current) {
          setQuery('');
          searchRef.current?.blur();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  /* ---------- handlers ---------- */

  const toggleRoute = (id: string, enabled: boolean): void => {
    setRoutes((prev) => prev.map((route) => (route.id === id ? { ...route, enabled } : route)));
  };

  const clearFilters = (): void => {
    setLevelFilter('ALL');
    setModuleFilter('ALL');
    setQuery('');
  };

  const selectEvent = (event: LogEvent): void => setSelectedId(event.id);

  const updateSettings = (patch: Partial<RouterSettings>): void => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = (): void => setSettings(seedSettings);

  const exportVisibleLogs = (): void => {
    const blob = new Blob([JSON.stringify(filteredLogs, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'telegramhubrouter-logs.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  /* ---------- render ---------- */

  return (
    <div className="flex min-h-screen bg-oled font-sans text-ink-2">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        errorCount={stats.errors}
        enabledRouteCount={enabledRouteCount}
        totalRouteCount={routes.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile brand strip */}
        <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center border border-ink bg-oled font-mono text-[10px] font-bold tracking-widest text-ink">
            [ TR ]
          </div>
          <div className="leading-tight">
            <p className="text-[13.5px] font-semibold tracking-tight text-ink">
              TelegramHubRouter
            </p>
            <p className="font-serif text-[12px] italic text-ink-4">Routing Engine v2</p>
          </div>
        </div>

        <Topbar
          title={TAB_TITLES[activeTab]}
          query={query}
          onQueryChange={setQuery}
          searchRef={searchRef}
          live={live}
          onToggleLive={() => setLive((prev) => !prev)}
          onExport={exportVisibleLogs}
          errorCount={stats.errors}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={activeTab} className="view-enter">
            {activeTab === 'overview' && (
              <Overview
                forwardedToday={stats.forwardedToday}
                errorCount={stats.errors}
                retryCount={stats.retries}
                avgLatencyMs={avgLatencyMs}
                p95LatencyMs={p95LatencyMs}
                routes={routes}
                criticalEvents={criticalEvents}
                onToggleRoute={toggleRoute}
                onOpenLogs={() => setActiveTab('logs')}
                onSelectEvent={selectEvent}
              />
            )}
            {activeTab === 'logs' && (
              <EventLogs
                events={filteredLogs}
                totalCount={logs.length}
                levelFilter={levelFilter}
                onLevelFilterChange={setLevelFilter}
                moduleFilter={moduleFilter}
                onModuleFilterChange={setModuleFilter}
                onClearFilters={clearFilters}
                query={query}
                selectedId={selectedId}
                onSelectEvent={selectEvent}
                live={live}
              />
            )}
            {activeTab === 'routes' && <Routes routes={routes} onToggleRoute={toggleRoute} />}
            {activeTab === 'channels' && <Channels channels={seedChannels} />}
            {activeTab === 'settings' && (
              <Settings settings={settings} onChange={updateSettings} onReset={resetSettings} />
            )}
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-5 sm:px-6 lg:px-8">
          <span>TelegramHubRouter — Routing Engine v2</span>
          <span className="tabular-nums">
            Session local · All times local · {formatCount(logs.length)} events buffered
          </span>
        </footer>
      </div>

      <EventInspector event={selectedEvent} onClose={() => setSelectedId(null)} />
    </div>
  );
}
