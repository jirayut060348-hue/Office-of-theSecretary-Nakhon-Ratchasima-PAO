import { prisma } from "@/lib/prisma";

/** ตัวเลือกของป๊อปอัพประกาศ (ใช้ทั้งฟอร์มหลังบ้านและตอนแสดงผล) */
export const POPUP_SHOW_ON = [
  { value: "home", label: "หน้าแรกเท่านั้น" },
  { value: "all", label: "ทุกหน้าของเว็บ" },
] as const;

export const POPUP_FREQUENCY = [
  { value: "daily", label: "วันละครั้ง", desc: "ผู้เข้าชมเห็นครั้งแรกของวัน แล้วไม่แสดงซ้ำจนถึงวันถัดไป" },
  { value: "session", label: "ครั้งเดียวต่อการเปิดเว็บ", desc: "แสดงอีกครั้งเมื่อปิดเบราว์เซอร์แล้วเปิดใหม่" },
  { value: "always", label: "ทุกครั้งที่เปิดหน้า", desc: "แสดงทุกครั้งที่เข้าหน้า (ผู้เข้าชมคลิกตรงไหนก็ได้เพื่อปิด)" },
] as const;

export type PopupShowOn = (typeof POPUP_SHOW_ON)[number]["value"];
export type PopupFrequency = (typeof POPUP_FREQUENCY)[number]["value"];

export const isShowOn = (v: string): v is PopupShowOn => POPUP_SHOW_ON.some((o) => o.value === v);
export const isFrequency = (v: string): v is PopupFrequency => POPUP_FREQUENCY.some((o) => o.value === v);

export type PopupStatus = "live" | "scheduled" | "expired" | "off";

/** สถานะ ณ เวลาปัจจุบัน: กำลังแสดง / ตั้งเวลาไว้ / หมดเวลา / ปิดอยู่ */
export function popupStatus(p: { isEnabled: boolean; startAt: Date | null; endAt: Date | null }, now = new Date()): PopupStatus {
  if (!p.isEnabled) return "off";
  if (p.endAt && p.endAt <= now) return "expired";
  if (p.startAt && p.startAt > now) return "scheduled";
  return "live";
}

export const POPUP_STATUS_LABEL: Record<PopupStatus, { text: string; cls: string }> = {
  live: { text: "กำลังแสดง", cls: "text-green-700 bg-green-50" },
  scheduled: { text: "ตั้งเวลาไว้", cls: "text-blue-700 bg-blue-50" },
  expired: { text: "หมดเวลาแล้ว", cls: "text-amber-700 bg-amber-50" },
  off: { text: "ปิดอยู่", cls: "text-slate-500 bg-slate-100" },
};

/** ป๊อปอัพที่ควรแสดงตอนนี้ (เปิดอยู่ + อยู่ในช่วงเวลา) เรียงตามลำดับ */
export async function getActivePopups() {
  const now = new Date();
  try {
    return await prisma.popup.findMany({
      where: {
        isEnabled: true,
        AND: [
          { OR: [{ startAt: null }, { startAt: { lte: now } }] },
          { OR: [{ endAt: null }, { endAt: { gt: now } }] },
        ],
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 10,
    });
  } catch {
    return [];
  }
}
