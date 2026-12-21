const pad = (value: number, length = 2): string => String(value).padStart(length, '0');

/** "16:35:12.408" */
export const formatClock = (timestampMs: number): string => {
  const date = new Date(timestampMs);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
};

/** "2026-12-17 16:35:12.408" */
export const formatFullTimestamp = (timestampMs: number): string => {
  const date = new Date(timestampMs);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${formatClock(timestampMs)}`;
};

/** "38,214" */
export const formatCount = (value: number): string => value.toLocaleString('en-US');
