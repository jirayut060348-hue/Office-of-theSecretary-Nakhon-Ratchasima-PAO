const MAX_FAILS = 5;
const MAX_FAILS_IP = 20;
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;

type Entry = { fails: number; first: number; lockedUntil: number };

const g = globalThis as unknown as { __loginGuard?: Map<string, Entry> };
const store = (g.__loginGuard ??= new Map<string, Entry>());

function get(key: string, now: number): Entry {
  const e = store.get(key);
  if (!e || (e.lockedUntil < now && now - e.first > WINDOW_MS)) {
    const fresh = { fails: 0, first: now, lockedUntil: 0 };
    store.set(key, fresh);
    return fresh;
  }
  return e;
}

export function lockedMinutes(account: string, ip: string, now = Date.now()): number {
  const until = Math.max(store.get(`a:${account}`)?.lockedUntil ?? 0, store.get(`ip:${ip}`)?.lockedUntil ?? 0);
  return until > now ? Math.ceil((until - now) / 60000) : 0;
}

export function recordFailure(account: string, ip: string, now = Date.now()) {
  for (const [key, max] of [[`a:${account}`, MAX_FAILS], [`ip:${ip}`, MAX_FAILS_IP]] as const) {
    const e = get(key, now);
    e.fails += 1;
    if (e.fails >= max) {
      e.lockedUntil = now + LOCK_MS;
      e.fails = 0;
      e.first = now;
    }
  }
  if (store.size > 5000) {
    for (const [k, e] of store) if (e.lockedUntil < now && now - e.first > WINDOW_MS) store.delete(k);
  }
}

export function recordSuccess(account: string) {
  store.delete(`a:${account}`);
}

export const LOGIN_LIMITS = { MAX_FAILS, LOCK_MINUTES: LOCK_MS / 60000 };
