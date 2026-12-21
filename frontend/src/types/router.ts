/* Core domain types for the TelegramHubRouter control surface. */

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

export type LogModule = 'Router' | 'WTelegram' | 'Forwarder' | 'Filter' | 'System';

export interface LogEvent {
  /** Unique, sortable identifier, e.g. "EVT-8F3A2C". */
  id: string;
  /** Epoch timestamp in milliseconds. */
  timestamp: number;
  level: LogLevel;
  module: LogModule;
  /** Short editorial title, e.g. "Message Forwarded". */
  title: string;
  /** Primary stream line, e.g. "@anime_source → @anime_hub_main · Message #48219 forwarded". */
  message: string;
  /** Subtle italic secondary line rendered next to the message. */
  detail?: string;
  /** End-to-end latency in milliseconds, when measurable. */
  latencyMs?: number;
  sourceChannelId?: string;
  targetChannelId?: string;
  messageId?: number;
  retryAttempt?: number;
  /** Structured payload rendered in the Event Inspector. */
  payload: Record<string, unknown>;
}

export interface RouteRule {
  id: string;
  name: string;
  sourceChannelId: string;
  targetChannelId: string;
  /** Human-readable filter tag names, e.g. "No Ads". */
  filters: string[];
  enabled: boolean;
  forwardedToday: number;
  totalForwarded: number;
  avgLatencyMs: number;
}

export type ChannelKind = 'source' | 'target' | 'hub';

export interface ChannelAccount {
  id: string;
  handle: string;
  title: string;
  kind: ChannelKind;
  /** MTProto session identifier. */
  session: string;
  connected: boolean;
  /** Remaining FloodWait seconds, when the server asked us to slow down. */
  floodWaitSeconds?: number;
  /** Current messages-per-minute throughput. */
  messagesPerMinute: number;
  /** Server-side rate limit, messages per minute. */
  rateLimitPerMinute: number;
  lastSeenMs: number;
}

export type RouterTab = 'overview' | 'logs' | 'routes' | 'channels' | 'settings';

export type FilterLevel = LogLevel | 'ALL';

export type ModuleFilter = LogModule | 'ALL';

export interface RouterSettings {
  instanceName: string;
  pollIntervalMs: number;
  maxConcurrency: number;
  bufferSize: number;
  maxRetries: number;
  retryBackoffMs: number;
  exponentialBackoff: boolean;
  flushIntervalMs: number;
  autoFlushThreshold: number;
}

export interface SessionStats {
  forwardedToday: number;
  errors: number;
  retries: number;
}
