"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export type PopupItem = {
  id: string;
  version: number; // updatedAt — แก้ป๊อปอัพแล้วผู้เข้าชมจะเห็นใหม่อีกครั้ง
  title: string; // ว่างได้ — ใช้เป็นคำอธิบายรูป
  imageUrl: string;
  linkUrl?: string;
  linkNewTab: boolean;
  showOn: string; // "home" | "all"
  frequency: string; // "always" | "session" | "daily"
};

type Labels = { label: string; close: string };

const HIDE_KEY = (p: PopupItem) => `sp-popup-hide:${p.id}:${p.version}`; // localStorage: วันที่ (เวลาไทย) ที่แสดงไปแล้ว
const SEEN_KEY = (p: PopupItem) => `sp-popup-seen:${p.id}:${p.version}`; // sessionStorage: เห็นแล้วในรอบนี้
const OPEN_DELAY = 400; // รอให้หน้าเว็บแสดงก่อนเล็กน้อย ไม่ให้ป๊อปอัพบังทันทีที่เปิด

/** วันที่วันนี้ตามเวลาไทย "YYYY-MM-DD" */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());

function store(kind: "local" | "session", key: string, value?: string): string | null {
  try {
    const s = kind === "local" ? window.localStorage : window.sessionStorage;
    if (value === undefined) return s.getItem(key);
    s.setItem(key, value);
  } catch {
    // โหมดส่วนตัว/ปิด storage → แสดงทุกครั้งแทน
  }
  return null;
}

/** ควรแสดงป๊อปอัพนี้กับผู้เข้าชมคนนี้ไหม (ตามหน้า + ความถี่) */
function shouldShow(p: PopupItem, pathname: string): boolean {
  if (p.showOn === "home" && pathname !== "/") return false;
  if (p.frequency === "daily" && store("local", HIDE_KEY(p)) === today()) return false;
  if (p.frequency === "session" && store("session", SEEN_KEY(p))) return false;
  return true;
}

/**
 * ป๊อปอัพประกาศแบบรูปล้วน ไร้ขอบ
 * - คลิก/แตะตรงไหนก็ได้ → ปิด (มีหลายประกาศ → ไปรูปถัดไป, รูปสุดท้าย → ปิด)
 * - ประกาศมีลิงก์ → คลิกที่รูปจะเปิดลิงก์ไปด้วย
 * - Esc ปิดทั้งหมด · มีปุ่มปิดสำหรับโปรแกรมอ่านหน้าจอ/คีย์บอร์ด (มองไม่เห็นจนกว่าจะกด Tab)
 */
export default function PopupModal({ popups, labels }: { popups: PopupItem[]; labels: Labels }) {
  const pathname = usePathname();
  const [items, setItems] = useState<PopupItem[]>([]);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // เลือกรายการที่ต้องแสดง (อ่าน storage ฝั่งเบราว์เซอร์) แล้วเปิดหลังหน่วงเล็กน้อย
  useEffect(() => {
    const list = popups.filter((p) => shouldShow(p, pathname));
    setItems(list);
    setIndex(0);
    if (!list.length) return;
    const timer = window.setTimeout(() => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      // นับว่า "เห็นแล้ว" ตามความถี่ที่ตั้งไว้
      for (const p of list) {
        if (p.frequency === "daily") store("local", HIDE_KEY(p), today());
        if (p.frequency === "session") store("session", SEEN_KEY(p), "1");
      }
    }, OPEN_DELAY);
    return () => window.clearTimeout(timer);
  }, [popups, pathname]);

  const closeAll = useCallback(() => {
    setOpen(false);
    returnFocus.current?.focus?.();
  }, []);

  /** คลิก 1 ครั้ง: ไปรูปถัดไป หรือปิดเมื่อเป็นรูปสุดท้าย */
  const advance = useCallback(() => {
    if (index < items.length - 1) {
      setLoaded(false);
      setIndex(index + 1);
    } else closeAll();
  }, [index, items.length, closeAll]);

  // Esc ปิด + ล็อกการเลื่อนหน้าระหว่างเปิด
  useEffect(() => {
    if (!open) return;
    // โฟกัสที่ตัวกล่อง (ปุ่มปิดยังซ่อนอยู่) — กด Tab แล้วปุ่มปิดจะปรากฏ
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, closeAll]);

  if (!open || !items.length) return null;
  const cur = items[Math.min(index, items.length - 1)];
  const next = items[index + 1];

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={cur.id}
      src={cur.imageUrl}
      alt={cur.title || labels.label}
      onLoad={() => setLoaded(true)}
      // รูปเสีย → ตัดรายการนี้ออก
      onError={() => setItems((list) => list.filter((p) => p.id !== cur.id))}
      className={`block max-w-[92vw] max-h-[88dvh] w-auto h-auto object-contain shadow-2xl transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
    />
  );

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={cur.title || labels.label}
      onClick={advance}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 cursor-pointer outline-none sp-popup-fade"
    >
      {/* ปุ่มปิดสำหรับคีย์บอร์ด/โปรแกรมอ่านหน้าจอ — ซ่อนจนกว่าจะได้โฟกัสด้วย Tab */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); closeAll(); }}
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:right-3 focus-visible:px-4 focus-visible:py-2 focus-visible:rounded-lg focus-visible:bg-white focus-visible:text-slate-800 focus-visible:text-sm"
      >
        ✕ {labels.close}
      </button>

      <div className="sp-popup-in">
        {cur.linkUrl ? (
          // ลิงก์: เปิดลิงก์ แล้วปล่อยให้ click ไปถึงพื้นหลังเพื่อปิด/ไปรูปถัดไป
          <a href={cur.linkUrl} {...(cur.linkNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {img}
          </a>
        ) : (
          img
        )}
      </div>

      {/* โหลดรูปถัดไปไว้ก่อน */}
      {next && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={next.imageUrl} alt="" aria-hidden className="hidden" />
      )}
    </div>
  );
}
