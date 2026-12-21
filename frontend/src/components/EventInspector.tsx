import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { LogEvent } from '../types/router';
import { formatClock, formatFullTimestamp } from '../lib/format';
import { LevelBadge } from './ui';

interface EventInspectorProps {
  event: LogEvent | null;
  onClose: () => void;
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function InspectorBody({ event, onClose }: { event: LogEvent; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyJson = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(event, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const metadata: Array<{ label: string; value: string }> = [
    { label: 'Source Channel ID', value: event.sourceChannelId ?? '—' },
    { label: 'Target Channel ID', value: event.targetChannelId ?? '—' },
    {
      label: 'Message ID',
      value: event.messageId !== undefined ? `#${event.messageId}` : '—',
    },
    {
      label: 'Retry Attempt',
      value: event.retryAttempt !== undefined ? String(event.retryAttempt) : '—',
    },
    {
      label: 'Latency',
      value: event.latencyMs !== undefined ? `${event.latencyMs} ms` : '—',
    },
    { label: 'Module', value: event.module },
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <div className="flex items-center gap-3">
          <LevelBadge level={event.level} />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-4">
            {event.module}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyJson}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-chip bg-surface px-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3 transition-colors hover:border-line-hover hover:text-ink"
          >
            {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-ink-4 transition-colors hover:border-line-chip hover:text-ink"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-5">
          Event Inspector
        </p>
        <h2 className="mt-2 font-serif text-[30px] leading-[1.1] tracking-tight text-ink">
          {event.title}
        </h2>
        <p className="mt-3 text-[13.5px] leading-relaxed text-ink-3">{event.message}</p>
        {event.detail && (
          <p className="mt-1.5 font-serif text-[15px] italic leading-snug text-ink-4">
            {event.detail}
          </p>
        )}

        {/* Identity */}
        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line">
          <div className="bg-oled px-4 py-3">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-5">
              Event ID
            </p>
            <p className="mt-1 font-mono text-[13px] text-ink tabular-nums">{event.id}</p>
          </div>
          <div className="bg-oled px-4 py-3">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-5">
              Timestamp
            </p>
            <p className="mt-1 font-mono text-[13px] text-ink tabular-nums">
              {formatClock(event.timestamp)}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-5 tabular-nums">
              {formatFullTimestamp(event.timestamp)}
            </p>
          </div>
        </div>

        {/* Metadata grid */}
        <h3 className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-5">
          Metadata
        </h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4">
          {metadata.map((row) => (
            <div key={row.label}>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-5">
                {row.label}
              </dt>
              <dd className="mt-1 break-all font-mono text-[12.5px] text-ink-2 tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Payload */}
        <h3 className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-5">
          Payload
        </h3>
        <div className="mt-3 overflow-hidden rounded-md border border-line bg-oled">
          {Object.entries(event.payload).map(([key, value], index) => (
            <div
              key={key}
              className={`flex items-baseline gap-4 px-4 py-2.5 ${
                index > 0 ? 'border-t border-line-subtle' : ''
              }`}
            >
              <span className="w-36 shrink-0 truncate font-mono text-[11px] text-ink-4">
                {key}
              </span>
              <span className="break-all font-mono text-[12px] text-[#FAFAFA] tabular-nums">
                {formatValue(value)}
              </span>
            </div>
          ))}
          <pre className="max-h-44 overflow-auto border-t border-line px-4 py-3 font-mono text-[10.5px] leading-relaxed text-ink-5">
            {JSON.stringify(event.payload, null, 2)}
          </pre>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-line px-6 py-4">
        <button
          type="button"
          onClick={copyJson}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink text-[13px] font-medium text-surface-alt transition-opacity hover:opacity-85"
        >
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? 'Copied to clipboard' : 'Copy event as JSON'}
        </button>
        <p className="mt-2.5 text-center font-mono text-[10px] text-ink-5">
          Press <kbd className="rounded border border-line-chip px-1">Esc</kbd> to close
        </p>
      </div>
    </div>
  );
}

export function EventInspector({ event, onClose }: EventInspectorProps) {
  const isOpen = event !== null;

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? '' : 'pointer-events-none'}`} aria-hidden={!isOpen}>
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close inspector"
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Event inspector"
        className={`absolute right-0 top-0 h-full w-full max-w-[440px] border-l border-line bg-surface-alt shadow-[-24px_0_64px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {event && <InspectorBody key={event.id} event={event} onClose={onClose} />}
      </aside>
    </div>
  );
}
