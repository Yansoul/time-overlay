export type RateLimitBinding = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

/**
 * Normalize client IP for rate-limiting keys:
 * - IPv4: exact address
 * - IPv6: /64 prefix (first 4 hextets) so rotating interface IDs cannot bypass limits
 */
export function normalizeClientIpKey(rawIp: string | null): string {
  if (!rawIp) {
    return "unknown";
  }
  const trimmed = rawIp.trim().toLowerCase();
  if (!trimmed) {
    return "unknown";
  }
  if (!trimmed.includes(":")) {
    return `v4:${trimmed}`;
  }

  const expanded = expandIpv6(trimmed);
  if (!expanded) {
    return `v6raw:${trimmed.slice(0, 39)}`;
  }
  return `v6:${expanded.slice(0, 4).join(":")}`;
}

function expandIpv6(address: string): string[] | null {
  const zoneIndex = address.indexOf("%");
  const clean = zoneIndex >= 0 ? address.slice(0, zoneIndex) : address;
  const parts = clean.split("::");
  if (parts.length > 2) {
    return null;
  }
  const left = parts[0] ? parts[0].split(":").filter(Boolean) : [];
  const right = parts[1] ? parts[1].split(":").filter(Boolean) : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0) {
    return null;
  }
  const full =
    parts.length === 2
      ? [...left, ...Array<string>(missing).fill("0"), ...right]
      : left;
  if (full.length !== 8) {
    return null;
  }
  return full.map((group) => group.padStart(4, "0"));
}

export class TokenBucketLimiter {
  private tokens: number;
  private lastRefillMs: number;

  constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number,
    nowMs = Date.now(),
  ) {
    this.tokens = capacity;
    this.lastRefillMs = nowMs;
  }

  take(nowMs = Date.now()): boolean {
    const elapsedSeconds = Math.max(0, (nowMs - this.lastRefillMs) / 1000);
    if (elapsedSeconds > 0) {
      this.tokens = Math.min(
        this.capacity,
        this.tokens + elapsedSeconds * this.refillPerSecond,
      );
      this.lastRefillMs = nowMs;
    }
    if (this.tokens < 1) {
      return false;
    }
    this.tokens -= 1;
    return true;
  }
}
