const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;

const requestLog = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

function pruneStaleEntries(now: number, windowMs: number) {
  if (requestLog.size < 500) return;
  const cutoff = now - windowMs;
  for (const [key, timestamps] of requestLog.entries()) {
    const active = timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      requestLog.delete(key);
    } else {
      requestLog.set(key, active);
    }
  }
}

export function checkRateLimit(
  clientKey: string,
  limit = MAX_REQUESTS,
  windowMs = WINDOW_MS,
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  pruneStaleEntries(now, windowMs);

  const recent = (requestLog.get(clientKey) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    requestLog.set(clientKey, recent);
    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  requestLog.set(clientKey, recent);

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
  };
}
