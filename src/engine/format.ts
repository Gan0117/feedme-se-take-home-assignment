/**
 * Format monetary values in Malaysian Ringgit as "RM XX.XX".
 */
export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `RM ${safeAmount.toFixed(2)}`;
}

/**
 * Format an epoch timestamp as 24-hour "HH:MM:SS".
 */
export function formatTime(epochMs: number): string {
  const date = new Date(epochMs);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * Format remaining cooking duration as "10.0s" -> "0.0s".
 */
export function formatCountdown(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs);
  return `${(clamped / 1000).toFixed(1)}s`;
}

/**
 * Format a concise full date + time string for tooltips.
 */
export function formatDateTime(epochMs: number): string {
  const date = new Date(epochMs);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day} ${formatTime(epochMs)}`;
}

/**
 * Format an epoch timestamp into a local datetime-local input value.
 */
export function toDateTimeLocalValue(epochMs: number): string {
  const date = new Date(epochMs);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
