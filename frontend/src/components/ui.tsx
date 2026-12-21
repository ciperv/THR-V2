import { TriangleAlert } from 'lucide-react';
import type { LogLevel } from '../types/router';

/* Typographic level badges — hierarchy without color. */
export function LevelBadge({ level, className = '' }: { level: LogLevel; className?: string }) {
  const base =
    'inline-flex items-center gap-1 justify-center min-w-[52px] px-2 py-[3px] rounded-[3px] font-mono text-[10px] leading-none tracking-[0.08em] whitespace-nowrap';

  switch (level) {
    case 'ERROR':
      return (
        <span
          className={`${base} bg-[#FAFAFA] text-[#09090B] font-bold border border-[#FAFAFA] ${className}`}
        >
          <TriangleAlert size={10} strokeWidth={2.5} aria-hidden />
          ERROR
        </span>
      );
    case 'WARN':
      return (
        <span
          className={`${base} italic bg-[#141417] text-[#E4E4E7] border border-dashed border-[#52525B] ${className}`}
        >
          WARN
        </span>
      );
    case 'DEBUG':
      return (
        <span className={`${base} italic text-[#52525B] border border-transparent ${className}`}>
          DEBUG
        </span>
      );
    default:
      return (
        <span className={`${base} text-[#A1A1AA] border border-[#27272A] ${className}`}>
          INFO
        </span>
      );
  }
}

/* Monochrome on/off switch. ON = inverted FAFAFA track. */
export function Toggle({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onCheckedChange(!checked);
      }}
      className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-200 ${
        checked ? 'bg-[#FAFAFA] border-[#FAFAFA]' : 'bg-transparent border-[#323238] hover:border-[#52525B]'
      }`}
    >
      <span
        className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-all duration-200 ${
          checked ? 'left-[18px] bg-[#09090B]' : 'left-[3px] bg-[#71717A]'
        }`}
      />
    </button>
  );
}

export function FilterTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line-chip bg-surface-hover px-2 py-[2px] font-mono text-[10px] leading-none tracking-wide text-ink-3">
      {label}
    </span>
  );
}

export function KindTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-[3px] border border-line-chip px-1.5 py-[2px] font-mono text-[9px] font-medium uppercase leading-none tracking-[0.14em] text-ink-4">
      {label}
    </span>
  );
}
