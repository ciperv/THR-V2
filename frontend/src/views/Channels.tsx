import { TriangleAlert } from 'lucide-react';
import type { ChannelAccount } from '../types/router';
import { formatClock } from '../lib/format';
import { KindTag } from '../components/ui';

interface ChannelsProps {
  channels: ChannelAccount[];
}

function statusOf(channel: ChannelAccount): { label: string; dotClass: string } {
  if (!channel.connected) {
    return { label: 'Disconnected', dotClass: 'border border-ink-5 bg-transparent' };
  }
  if (channel.floodWaitSeconds && channel.floodWaitSeconds > 0) {
    return { label: `FloodWait ${channel.floodWaitSeconds}s`, dotClass: 'bg-ink-2' };
  }
  return { label: 'Connected', dotClass: 'bg-ink animate-pulse' };
}

export function Channels({ channels }: ChannelsProps) {
  const connectedCount = channels.filter((channel) => channel.connected).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[26px] leading-none text-ink">
            Connected <span className="italic text-ink-3">Channels</span>
          </h2>
          <p className="mt-1.5 font-serif text-[15px] italic text-ink-4">
            Hubs, sources, and targets under one session roof.
          </p>
        </div>
        <p className="font-mono text-[11px] text-ink-5 tabular-nums">
          {connectedCount} of {channels.length} connected
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Channels">
        {channels.map((channel) => {
          const status = statusOf(channel);
          const utilization = Math.min(
            100,
            Math.round((channel.messagesPerMinute / Math.max(1, channel.rateLimitPerMinute)) * 100),
          );
          return (
            <article
              key={channel.id}
              className="rounded-lg border border-line bg-surface p-5 transition-colors duration-150 hover:border-line-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 truncate font-mono text-[13.5px] font-medium text-ink tabular-nums">
                  {channel.handle}
                </p>
                <KindTag label={channel.kind} />
              </div>
              <p className="mt-1 truncate text-[13px] text-ink-3">{channel.title}</p>

              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                  {status.label}
                </span>
                <span className="font-mono text-[10px] text-ink-5 tabular-nums">
                  seen {formatClock(channel.lastSeenMs)}
                </span>
              </div>

              <p className="mt-2 font-mono text-[11px] text-ink-5 tabular-nums">
                {channel.session}
              </p>

              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-5">
                    Throughput
                  </span>
                  <span className="font-mono text-[11px] text-ink-3 tabular-nums">
                    {channel.messagesPerMinute} / {channel.rateLimitPerMinute} msgs/min
                  </span>
                </div>
                <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-line">
                  <div
                    className={`h-full rounded-full ${channel.connected ? 'bg-ink' : 'bg-ink-5'}`}
                    style={{ width: `${utilization}%` }}
                  />
                </div>
              </div>

              {channel.floodWaitSeconds !== undefined && channel.floodWaitSeconds > 0 && (
                <p className="mt-4 flex items-center gap-2 rounded-md border border-dashed border-[#52525B] bg-select px-3 py-2 font-mono text-[11px] text-ink-2 tabular-nums">
                  <TriangleAlert size={12} aria-hidden />
                  Cooldown active — resumes in {channel.floodWaitSeconds}s
                </p>
              )}
            </article>
          );
        })}
      </section>

      <p className="font-mono text-[10px] text-ink-5">
        Rate limits are enforced server-side. FloodWait states pause outbound queues automatically.
      </p>
    </div>
  );
}
