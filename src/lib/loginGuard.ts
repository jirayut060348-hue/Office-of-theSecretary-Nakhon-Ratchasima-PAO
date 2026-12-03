/**
 * กันการเดารหัสผ่าน (brute-force)
 * - ผิดเกิน MAX_FAILS ครั้ง ภายใน WINDOW_MS ต่อ "บัญชี" → ล็อกบัญชีนั้นชั่วคราว LOCK_MS
 * - ผิดเกิน MAX_FAILS_IP ครั้ง ต่อ "IP" → ล็อก IP นั้น (กันการไล่เดาหลายบัญชี)
 * - ล็อกอินสำเร็จ → ล้างตัวนับของบัญชีนั้น
 *
 * หมายเหตุ: เก็บในหน่วยความจำของเซิร์ฟเวอร์ — รีสตาร์ตแล้วตัวนับหาย
 * ถ้า deploy หลายเครื่อง ควรย้ายไปเก็บใน Redis/ฐานข้อมูล
 */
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

/** ถูกล็อกอยู่ไหม — คืนจำนวนนาทีที่ต้องรอ (0 = ไม่ล็อก) */
export function lockedMinutes(account: string, ip: string, now = Date.now()): number {
  const until = Math.max(store.get(`a:${account}`)?.lockedUntil ?? 0, store.get(`ip:${ip}`)?.lockedUntil ?? 0);
  return until > now ? Math.ceil((until - now) / 60000) : 0;
}

/** บันทึกการล็อกอินผิด */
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
  // กันหน่วยความจำโต: ล้างรายการเก่า
  if (store.size > 5000) {
    for (const [k, e] of store) if (e.lockedUntil < now && now - e.first > WINDOW_MS) store.delete(k);
  }
}

/** ล็อกอินสำเร็จ → ล้างตัวนับของบัญชี */
export function recordSuccess(account: string) {
  store.delete(`a:${account}`);
}

export const LOGIN_LIMITS = { MAX_FAILS, LOCK_MINUTES: LOCK_MS / 60000 };
