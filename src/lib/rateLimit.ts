type Hit = { count: number; reset: number };

const g = globalThis as unknown as { __rateLimit?: Map<string, Hit> };
const store = (g.__rateLimit ??= new Map<string, Hit>());

export type RateResult = { ok: boolean; retryAfter: number; remaining: number };

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateResult {
  const e = store.get(key);
  if (!e || e.reset <= now) {
    store.set(key, { count: 1, reset: now + windowMs });
    if (store.size > 10000) {
      for (const [k, v] of store) if (v.reset <= now) store.delete(k);
    }
    return { ok: true, retryAfter: 0, remaining: limit - 1 };
  }
  e.count += 1;
  if (e.count > limit) return { ok: false, retryAfter: Math.ceil((e.reset - now) / 1000), remaining: 0 };
  return { ok: true, retryAfter: 0, remaining: Math.max(0, limit - e.count) };
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "local"
  );
}
