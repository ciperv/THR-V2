import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { RouterSettings } from '../types/router';
import { Toggle } from '../components/ui';

interface SettingsProps {
  settings: RouterSettings;
  onChange: (patch: Partial<RouterSettings>) => void;
  onReset: () => void;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-5">
        {label}
      </span>
      <span className="mt-2 block">{children}</span>
      {hint && (
        <span className="mt-1.5 block font-serif text-[13px] italic text-ink-4">{hint}</span>
      )}
    </label>
  );
}

const inputClass =
  'h-10 w-full rounded-md border border-line bg-oled px-3 font-mono text-[13px] text-ink tabular-nums focus:border-line-hover focus:outline-none';

function numberPatch(
  onChange: (patch: Partial<RouterSettings>) => void,
  key: 'pollIntervalMs' | 'maxConcurrency' | 'bufferSize' | 'maxRetries' | 'retryBackoffMs' | 'flushIntervalMs' | 'autoFlushThreshold',
) {
  return (event: React.ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.valueAsNumber;
    onChange({ [key]: Number.isNaN(value) ? 0 : value } as Partial<RouterSettings>);
  };
}

export function Settings({ settings, onChange, onReset }: SettingsProps) {
  const [saved, setSaved] = useState(false);

  const handleSave = (): void => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h2 className="font-serif text-[26px] leading-none text-ink">
          Router <span className="italic text-ink-3">Settings</span>
        </h2>
        <p className="mt-1.5 font-serif text-[15px] italic text-ink-4">
          Configuration for this engine session.
        </p>
      </div>

      {/* Instance */}
      <section className="rounded-lg border border-line bg-surface p-6">
        <h3 className="font-serif text-[19px] leading-none text-ink">
          Instance <span className="italic text-ink-4">identity</span>
        </h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Instance name" hint="Shown in session logs and exports.">
            <input
              value={settings.instanceName}
              onChange={(event) => onChange({ instanceName: event.target.value })}
              className={inputClass}
              aria-label="Instance name"
            />
          </Field>
          <Field label="Poll interval · ms" hint="How often sources are scanned for updates.">
            <input
              type="number"
              min={250}
              step={250}
              value={settings.pollIntervalMs}
              onChange={numberPatch(onChange, 'pollIntervalMs')}
              className={inputClass}
              aria-label="Poll interval in milliseconds"
            />
          </Field>
        </div>
      </section>

      {/* Concurrency & buffer */}
      <section className="rounded-lg border border-line bg-surface p-6">
        <h3 className="font-serif text-[19px] leading-none text-ink">
          Concurrency <span className="italic text-ink-4">& buffer</span>
        </h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Max concurrency">
            <input
              type="number"
              min={1}
              max={64}
              value={settings.maxConcurrency}
              onChange={numberPatch(onChange, 'maxConcurrency')}
              className={inputClass}
              aria-label="Maximum concurrency"
            />
          </Field>
          <Field label="Buffer size · msgs">
            <input
              type="number"
              min={10}
              step={10}
              value={settings.bufferSize}
              onChange={numberPatch(onChange, 'bufferSize')}
              className={inputClass}
              aria-label="Buffer size in messages"
            />
          </Field>
          <Field label="Flush interval · ms" hint="Scheduled queue flush, even below threshold.">
            <input
              type="number"
              min={1000}
              step={1000}
              value={settings.flushIntervalMs}
              onChange={numberPatch(onChange, 'flushIntervalMs')}
              className={inputClass}
              aria-label="Buffer flush interval in milliseconds"
            />
          </Field>
          <Field label="Auto-flush threshold" hint="Flush immediately once the queue reaches this depth.">
            <input
              type="number"
              min={1}
              step={10}
              value={settings.autoFlushThreshold}
              onChange={numberPatch(onChange, 'autoFlushThreshold')}
              className={inputClass}
              aria-label="Auto-flush threshold"
            />
          </Field>
        </div>
      </section>

      {/* Retry policy */}
      <section className="rounded-lg border border-line bg-surface p-6">
        <h3 className="font-serif text-[19px] leading-none text-ink">
          Retry <span className="italic text-ink-4">policy</span>
        </h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Max retries">
            <input
              type="number"
              min={0}
              max={10}
              value={settings.maxRetries}
              onChange={numberPatch(onChange, 'maxRetries')}
              className={inputClass}
              aria-label="Maximum retry attempts"
            />
          </Field>
          <Field label="Retry backoff · ms">
            <input
              type="number"
              min={100}
              step={100}
              value={settings.retryBackoffMs}
              onChange={numberPatch(onChange, 'retryBackoffMs')}
              className={inputClass}
              aria-label="Retry backoff in milliseconds"
            />
          </Field>
          <div className="flex items-center justify-between gap-4 rounded-md border border-line bg-oled px-4 py-3 sm:col-span-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-5">
                Exponential backoff
              </p>
              <p className="mt-1 font-serif text-[13.5px] italic text-ink-4">
                Each retry waits twice as long as the previous attempt.
              </p>
            </div>
            <Toggle
              checked={settings.exponentialBackoff}
              onCheckedChange={(next) => onChange({ exponentialBackoff: next })}
              label="Toggle exponential backoff"
            />
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-5 text-[13px] font-medium text-surface-alt transition-opacity hover:opacity-85"
        >
          {saved ? <Check size={14} aria-hidden /> : null}
          {saved ? 'Saved' : 'Save session settings'}
        </button>
        <button
          type="button"
          onClick={() => {
            onReset();
            handleSave();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-line-chip px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3 transition-colors hover:border-line-hover hover:text-ink"
        >
          <RotateCcw size={13} aria-hidden />
          Reset defaults
        </button>
        <p className="font-mono text-[10.5px] text-ink-5">
          Changes apply instantly to this session.
        </p>
      </div>
    </div>
  );
}
