// Retry-After may be seconds or an HTTP date (RFC 9110 10.2.3).
export function parseRetryAfter(header: string, now: number): number {
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return seconds * 1000;
  return Math.max(0, Date.parse(header) - now);
}
