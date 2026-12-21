import type {
  ChannelAccount,
  LogEvent,
  LogLevel,
  LogModule,
  RouteRule,
  RouterSettings,
} from '../types/router';

/* ------------------------------------------------------------------ */
/* Seed data                                                           */
/* ------------------------------------------------------------------ */

const now = Date.now();
const minutesAgo = (m: number): number => now - m * 60_000;

export const seedChannels: ChannelAccount[] = [
  {
    id: 'ch-anime-source',
    handle: '@anime_source',
    title: 'Anime Source Feed',
    kind: 'source',
    session: 'sess-anime-01',
    connected: true,
    messagesPerMinute: 42,
    rateLimitPerMinute: 60,
    lastSeenMs: minutesAgo(0.05),
  },
  {
    id: 'ch-anime-hub',
    handle: '@anime_hub_main',
    title: 'Anime Hub — Main Channel',
    kind: 'hub',
    session: 'sess-hub-01',
    connected: true,
    messagesPerMinute: 42,
    rateLimitPerMinute: 120,
    lastSeenMs: minutesAgo(0.05),
  },
  {
    id: 'ch-tech-daily',
    handle: '@tech_daily',
    title: 'Tech Daily Wire',
    kind: 'source',
    session: 'sess-tech-01',
    connected: true,
    messagesPerMinute: 28,
    rateLimitPerMinute: 60,
    lastSeenMs: minutesAgo(0.4),
  },
  {
    id: 'ch-crypto-hub',
    handle: '@crypto_signals_hub',
    title: 'Crypto Signals Hub',
    kind: 'hub',
    session: 'sess-hub-02',
    connected: true,
    floodWaitSeconds: 42,
    messagesPerMinute: 18,
    rateLimitPerMinute: 90,
    lastSeenMs: minutesAgo(1.2),
  },
  {
    id: 'ch-design-lab',
    handle: '@design_lab',
    title: 'Design Lab Portfolio',
    kind: 'source',
    session: 'sess-design-01',
    connected: false,
    messagesPerMinute: 0,
    rateLimitPerMinute: 60,
    lastSeenMs: minutesAgo(26),
  },
  {
    id: 'ch-film-archive',
    handle: '@film_archive',
    title: 'Film Archive Collection',
    kind: 'target',
    session: 'sess-film-01',
    connected: true,
    messagesPerMinute: 11,
    rateLimitPerMinute: 60,
    lastSeenMs: minutesAgo(3.1),
  },
  {
    id: 'ch-news-wire',
    handle: '@news_wire_global',
    title: 'Global News Wire',
    kind: 'source',
    session: 'sess-news-01',
    connected: true,
    messagesPerMinute: 57,
    rateLimitPerMinute: 60,
    lastSeenMs: minutesAgo(0.2),
  },
  {
    id: 'ch-music-vault',
    handle: '@music_vault',
    title: 'Music Vault Drops',
    kind: 'source',
    session: 'sess-music-01',
    connected: true,
    messagesPerMinute: 9,
    rateLimitPerMinute: 60,
    lastSeenMs: minutesAgo(6.4),
  },
];

export const seedRoutes: RouteRule[] = [
  {
    id: 'rt-01',
    name: 'Anime Simulcast Relay',
    sourceChannelId: '@anime_source',
    targetChannelId: '@anime_hub_main',
    filters: ['No Ads', 'Media Only'],
    enabled: true,
    forwardedToday: 1284,
    totalForwarded: 48219,
    avgLatencyMs: 38,
  },
  {
    id: 'rt-02',
    name: 'Tech Digest Mirror',
    sourceChannelId: '@tech_daily',
    targetChannelId: '@crypto_signals_hub',
    filters: ['Keyword Match', 'No Ads'],
    enabled: true,
    forwardedToday: 862,
    totalForwarded: 19340,
    avgLatencyMs: 44,
  },
  {
    id: 'rt-03',
    name: 'Design Portfolio Feed',
    sourceChannelId: '@design_lab',
    targetChannelId: '@anime_hub_main',
    filters: ['Media Only'],
    enabled: false,
    forwardedToday: 0,
    totalForwarded: 4210,
    avgLatencyMs: 51,
  },
  {
    id: 'rt-04',
    name: 'Cinema Archive Relay',
    sourceChannelId: '@film_archive',
    targetChannelId: '@anime_hub_main',
    filters: ['No Ads'],
    enabled: true,
    forwardedToday: 431,
    totalForwarded: 11287,
    avgLatencyMs: 47,
  },
  {
    id: 'rt-05',
    name: 'Breaking News Wire',
    sourceChannelId: '@news_wire_global',
    targetChannelId: '@crypto_signals_hub',
    filters: ['Keyword Match'],
    enabled: true,
    forwardedToday: 2145,
    totalForwarded: 62094,
    avgLatencyMs: 41,
  },
  {
    id: 'rt-06',
    name: 'Music Vault Sync',
    sourceChannelId: '@music_vault',
    targetChannelId: '@anime_hub_main',
    filters: ['No Ads', 'Media Only'],
    enabled: true,
    forwardedToday: 296,
    totalForwarded: 8931,
    avgLatencyMs: 52,
  },
  {
    id: 'rt-07',
    name: 'Cross-Hub Overflow',
    sourceChannelId: '@anime_hub_main',
    targetChannelId: '@crypto_signals_hub',
    filters: ['Keyword Match', 'No Ads'],
    enabled: false,
    forwardedToday: 0,
    totalForwarded: 1337,
    avgLatencyMs: 63,
  },
];

export const seedSettings: RouterSettings = {
  instanceName: 'hub-router-prod-01',
  pollIntervalMs: 2500,
  maxConcurrency: 8,
  bufferSize: 500,
  maxRetries: 3,
  retryBackoffMs: 1500,
  exponentialBackoff: true,
  flushIntervalMs: 15000,
  autoFlushThreshold: 120,
};

/* ------------------------------------------------------------------ */
/* Initial logs                                                        */
/* ------------------------------------------------------------------ */

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

const randomHex = (length: number): string =>
  Array.from({ length }, () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]).join('');

interface LogSeed {
  offsetMs: number;
  level: LogLevel;
  module: LogModule;
  title: string;
  message: string;
  detail?: string;
  latencyMs?: number;
  sourceChannelId?: string;
  targetChannelId?: string;
  messageId?: number;
  retryAttempt?: number;
  payload: Record<string, unknown>;
}

const SEED_LOGS: LogSeed[] = [
  {
    offsetMs: 8_000,
    level: 'INFO',
    module: 'Forwarder',
    title: 'Message Forwarded',
    message: '@anime_source → @anime_hub_main · Message #48219 forwarded',
    detail: 'Media group of 4 · no ads detected',
    latencyMs: 38,
    sourceChannelId: '@anime_source',
    targetChannelId: '@anime_hub_main',
    messageId: 48219,
    retryAttempt: 0,
    payload: { route_id: 'rt-01', message_id: 48219, media_group_id: '88213', filter_pass: true },
  },
  {
    offsetMs: 24_000,
    level: 'INFO',
    module: 'Router',
    title: 'Message Forwarded',
    message: '@news_wire_global → @crypto_signals_hub · Message #99102 forwarded',
    detail: 'Keyword match: "markets"',
    latencyMs: 41,
    sourceChannelId: '@news_wire_global',
    targetChannelId: '@crypto_signals_hub',
    messageId: 99102,
    retryAttempt: 0,
    payload: { route_id: 'rt-05', message_id: 99102, matched_keywords: ['markets'], priority: 'high' },
  },
  {
    offsetMs: 47_000,
    level: 'DEBUG',
    module: 'Filter',
    title: 'Filter Evaluation',
    message: 'Evaluating filters for Message #19340 on @tech_daily',
    detail: 'No Ads passed · Keyword Match pending',
    latencyMs: 4,
    sourceChannelId: '@tech_daily',
    messageId: 19340,
    payload: { route_id: 'rt-02', checks: { no_ads: true, keyword_match: null }, text_length: 412 },
  },
  {
    offsetMs: 72_000,
    level: 'WARN',
    module: 'WTelegram',
    title: 'FloodWait Received',
    message: 'Server requested a 42s cooldown on @crypto_signals_hub',
    detail: 'Outbound queue paused · buffer holding 17 messages',
    retryAttempt: 1,
    sourceChannelId: '@tech_daily',
    targetChannelId: '@crypto_signals_hub',
    payload: { flood_wait_seconds: 42, queue_depth: 17, session: 'sess-hub-02' },
  },
  {
    offsetMs: 108_000,
    level: 'INFO',
    module: 'Forwarder',
    title: 'Message Forwarded',
    message: '@tech_daily → @crypto_signals_hub · Message #19341 forwarded',
    detail: 'Retry 1 succeeded after cooldown',
    latencyMs: 96,
    sourceChannelId: '@tech_daily',
    targetChannelId: '@crypto_signals_hub',
    messageId: 19341,
    retryAttempt: 1,
    payload: { route_id: 'rt-02', message_id: 19341, retry_attempt: 1, backoff_ms: 1500 },
  },
  {
    offsetMs: 140_000,
    level: 'INFO',
    module: 'System',
    title: 'Buffer Flushed',
    message: 'Buffer flush complete · 120 messages in 1.9s',
    detail: 'Flush threshold reached on the global queue',
    latencyMs: 1900,
    payload: { buffer_size: 500, flushed: 120, flush_interval_ms: 15000 },
  },
  {
    offsetMs: 185_000,
    level: 'DEBUG',
    module: 'Router',
    title: 'Update Deduped',
    message: 'Duplicate update ignored for Message #48211',
    detail: 'Seen 3s ago on @anime_source · hash match',
    latencyMs: 2,
    sourceChannelId: '@anime_source',
    messageId: 48211,
    payload: { update_id: 7712904, dedupe_hash: '9f2c41', source: '@anime_source' },
  },
  {
    offsetMs: 221_000,
    level: 'ERROR',
    module: 'WTelegram',
    title: 'Connection Dropped',
    message: 'Session @design_lab disconnected · transport closed',
    detail: 'Reconnect scheduled with exponential backoff',
    retryAttempt: 2,
    sourceChannelId: '@design_lab',
    payload: { session: 'sess-design-01', error_code: 'CONNECTION_CLOSED', retry_attempt: 2, backoff_ms: 6000 },
  },
  {
    offsetMs: 260_000,
    level: 'INFO',
    module: 'Filter',
    title: 'Message Rejected',
    message: 'Message #77120 on @film_archive dropped by No Ads filter',
    detail: 'Promotional link pattern matched',
    latencyMs: 6,
    sourceChannelId: '@film_archive',
    messageId: 77120,
    payload: { route_id: 'rt-04', message_id: 77120, rejected_by: 'no_ads', pattern: 'promo_link' },
  },
  {
    offsetMs: 302_000,
    level: 'INFO',
    module: 'Forwarder',
    title: 'Message Forwarded',
    message: '@music_vault → @anime_hub_main · Message #5508 forwarded',
    detail: 'Audio attachment · 8.4 MB',
    latencyMs: 52,
    sourceChannelId: '@music_vault',
    targetChannelId: '@anime_hub_main',
    messageId: 5508,
    retryAttempt: 0,
    payload: { route_id: 'rt-06', message_id: 5508, media_type: 'audio', size_bytes: 8_400_000 },
  },
  {
    offsetMs: 341_000,
    level: 'WARN',
    module: 'Router',
    title: 'Retry Scheduled',
    message: 'Forward to @crypto_signals_hub scheduled for retry 2',
    detail: 'Target timeout at 2000ms · backing off 3000ms',
    retryAttempt: 2,
    targetChannelId: '@crypto_signals_hub',
    payload: { route_id: 'rt-05', timeout_ms: 2000, backoff_ms: 3000, retry_attempt: 2 },
  },
  {
    offsetMs: 390_000,
    level: 'INFO',
    module: 'System',
    title: 'Polling Cycle Complete',
    message: 'Polling cycle complete · 6 sources scanned in 812ms',
    detail: '2 new updates · 0 errors across sessions',
    latencyMs: 812,
    payload: { poll_interval_ms: 2500, sources_scanned: 6, new_updates: 2 },
  },
  {
    offsetMs: 430_000,
    level: 'DEBUG',
    module: 'WTelegram',
    title: 'Session Keep-Alive',
    message: 'Keep-alive ping acknowledged by hub session in 118ms',
    detail: 'sess-hub-01 · MTProto ping',
    latencyMs: 118,
    payload: { session: 'sess-hub-01', ping_ms: 118 },
  },
  {
    offsetMs: 475_000,
    level: 'ERROR',
    module: 'Forwarder',
    title: 'Target Unreachable',
    message: 'Forward to @anime_hub_main failed after 3 attempts',
    detail: 'Last error: CHAT_WRITE_FORBIDDEN · message quarantined',
    retryAttempt: 3,
    sourceChannelId: '@anime_source',
    targetChannelId: '@anime_hub_main',
    messageId: 48190,
    payload: { route_id: 'rt-01', message_id: 48190, error_code: 'CHAT_WRITE_FORBIDDEN', attempts: 3 },
  },
  {
    offsetMs: 520_000,
    level: 'INFO',
    module: 'Router',
    title: 'Route Evaluating',
    message: 'Evaluating Message #99103 against 7 active rules',
    detail: '2 rules matched · 5 skipped by filter tags',
    latencyMs: 9,
    sourceChannelId: '@news_wire_global',
    messageId: 99103,
    payload: { rules_evaluated: 7, rules_matched: 2, message_id: 99103 },
  },
  {
    offsetMs: 566_000,
    level: 'WARN',
    module: 'System',
    title: 'Approaching Rate Limit',
    message: '@news_wire_global is at 57/60 messages per minute',
    detail: 'Outbound pacing engaged · no messages dropped',
    sourceChannelId: '@news_wire_global',
    payload: { channel: '@news_wire_global', current_mpm: 57, limit_mpm: 60 },
  },
  {
    offsetMs: 612_000,
    level: 'INFO',
    module: 'Forwarder',
    title: 'Message Forwarded',
    message: '@film_archive → @anime_hub_main · Message #77121 forwarded',
    detail: 'Document attachment · 24.1 MB',
    latencyMs: 47,
    sourceChannelId: '@film_archive',
    targetChannelId: '@anime_hub_main',
    messageId: 77121,
    retryAttempt: 0,
    payload: { route_id: 'rt-04', message_id: 77121, media_type: 'document', size_bytes: 24_100_000 },
  },
  {
    offsetMs: 660_000,
    level: 'DEBUG',
    module: 'Filter',
    title: 'Keyword Scan',
    message: 'Keyword scan complete for Message #19339 · 0 matches',
    detail: 'Scanned 14 configured keywords',
    latencyMs: 3,
    sourceChannelId: '@tech_daily',
    messageId: 19339,
    payload: { message_id: 19339, keywords_scanned: 14, matches: 0 },
  },
];

export function buildInitialLogs(): LogEvent[] {
  const base = Date.now();
  return SEED_LOGS.map((seed) => ({
    id: `EVT-${randomHex(6)}`,
    timestamp: base - seed.offsetMs,
    level: seed.level,
    module: seed.module,
    title: seed.title,
    message: seed.message,
    detail: seed.detail,
    latencyMs: seed.latencyMs,
    sourceChannelId: seed.sourceChannelId,
    targetChannelId: seed.targetChannelId,
    messageId: seed.messageId,
    retryAttempt: seed.retryAttempt,
    payload: seed.payload,
  })).sort((a, b) => b.timestamp - a.timestamp);
}

/* ------------------------------------------------------------------ */
/* Live event generator                                                */
/* ------------------------------------------------------------------ */

const LIVE_MODELS: Array<{
  weight: number;
  make: () => Omit<LogEvent, 'id' | 'timestamp'>;
}> = [
  {
    weight: 0.5,
    make: () => {
      const route = pick(seedRoutes.filter((r) => r.enabled));
      const messageId = 49000 + Math.floor(Math.random() * 60000);
      return {
        level: 'INFO',
        module: 'Forwarder',
        title: 'Message Forwarded',
        message: `${route.sourceChannelId} → ${route.targetChannelId} · Message #${messageId} forwarded`,
        detail: pick([
          'Media group forwarded · filters passed',
          'Text message · no attachments',
          'Document attachment forwarded',
          'Keyword match confirmed · priority normal',
        ]),
        latencyMs: 28 + Math.floor(Math.random() * 48),
        sourceChannelId: route.sourceChannelId,
        targetChannelId: route.targetChannelId,
        messageId,
        retryAttempt: 0,
        payload: { route_id: route.id, message_id: messageId, filter_pass: true },
      };
    },
  },
  {
    weight: 0.62,
    make: () => ({
      level: 'DEBUG',
      module: pick<LogModule>(['Router', 'Filter', 'WTelegram']),
      title: pick(['Update Deduped', 'Session Keep-Alive', 'Keyword Scan']),
      message: `Background ${pick(['dedupe check', 'keep-alive ping', 'keyword scan'])} completed`,
      detail: 'No routing impact · sampled at 10%',
      latencyMs: 2 + Math.floor(Math.random() * 30),
      payload: { sampled: true, trace_id: randomHex(8) },
    }),
  },
  {
    weight: 0.74,
    make: () => {
      const route = pick(seedRoutes);
      return {
        level: 'INFO',
        module: pick<LogModule>(['Router', 'System', 'Filter']),
        title: pick(['Route Evaluating', 'Buffer Flushed', 'Polling Cycle Complete']),
        message: `Route ${route.id} evaluated against ${route.sourceChannelId}`,
        detail: pick(['Queue depth nominal', 'All filters passed', 'Cycle finished within budget']),
        latencyMs: 6 + Math.floor(Math.random() * 120),
        sourceChannelId: route.sourceChannelId,
        targetChannelId: route.targetChannelId,
        payload: { route_id: route.id, rules_evaluated: 7 },
      };
    },
  },
  {
    weight: 0.89,
    make: () => {
      const target = pick(seedChannels.filter((c) => c.kind !== 'source'));
      const seconds = 8 + Math.floor(Math.random() * 50);
      return {
        level: 'WARN',
        module: pick<LogModule>(['WTelegram', 'Router', 'System']),
        title: pick(['FloodWait Received', 'Retry Scheduled', 'Approaching Rate Limit']),
        message: `Server pacing ${target.handle} · cooldown ${seconds}s`,
        detail: 'Outbound queue holding · no messages dropped',
        retryAttempt: 1,
        targetChannelId: target.handle,
        payload: { flood_wait_seconds: seconds, channel: target.handle, queue_depth: 6 + Math.floor(Math.random() * 20) },
      };
    },
  },
  {
    weight: 1,
    make: () => {
      const session = pick(seedChannels);
      const route = pick(seedRoutes);
      return {
        level: 'ERROR',
        module: pick<LogModule>(['WTelegram', 'Forwarder']),
        title: pick(['Connection Dropped', 'Target Unreachable']),
        message: `${pick(['Session', 'Forward'])} ${session.handle} failed · retry ${1 + Math.floor(Math.random() * 3)} of 3`,
        detail: 'Reconnect scheduled with exponential backoff',
        retryAttempt: 1 + Math.floor(Math.random() * 3),
        sourceChannelId: route.sourceChannelId,
        targetChannelId: route.targetChannelId,
        payload: { session: session.session, route_id: route.id, error_code: pick(['CONNECTION_CLOSED', 'TIMEOUT_AFTER_2000MS', 'CHAT_WRITE_FORBIDDEN']) },
      };
    },
  },
];

export function createLiveLogEvent(): LogEvent {
  const roll = Math.random();
  const model = LIVE_MODELS.find((m) => roll < m.weight) ?? LIVE_MODELS[LIVE_MODELS.length - 1];
  const event = model.make();
  return {
    ...event,
    id: `EVT-${randomHex(6)}`,
    timestamp: Date.now(),
  };
}
