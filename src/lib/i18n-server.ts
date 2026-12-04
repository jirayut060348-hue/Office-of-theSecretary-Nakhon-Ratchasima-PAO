import { cache } from "react";
import { cookies } from "next/headers";
import { getSiteSetting } from "./siteSettings";
import { DICTS, LANG_COOKIE, isLang, type Lang } from "./i18n";

/**
 * ภาษาที่ใช้แสดงผลของ request นี้
 * - เปิดปุ่มสลับภาษา → ใช้ภาษาที่ผู้เข้าชมเลือกไว้ (cookie) ถ้ามี
 * - ไม่เช่นนั้น → ภาษาเริ่มต้นที่ตั้งในหลังบ้าน
 */
export const getLang = cache(async (): Promise<Lang> => {
  const s = await getSiteSetting();
  const fallback: Lang = isLang(s?.defaultLang) ? s.defaultLang : "th";
  if (s?.langSwitcher === false) return fallback;
  try {
    const c = (await cookies()).get(LANG_COOKIE)?.value;
    return isLang(c) ? c : fallback;
  } catch {
    return fallback;
  }
});

/** { lang, t } — t = ข้อความหน้าเว็บตามภาษา */
export async function getI18n() {
  const lang = await getLang();
  return { lang, t: DICTS[lang] };
}
