import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getSiteSetting } from "@/lib/siteSettings";
import { getI18n } from "@/lib/i18n-server";
import { pick } from "@/lib/i18n";
import { safeHref } from "@/lib/url";
import { deptName, deptNameEn } from "@/lib/departments";

export const SITE_FALLBACK = {
  siteName: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  siteNameEn: "Office of the Secretary, Nakhon Ratchasima PAO",
};

export const DEFAULT_LOGO = "/logo.png";

export type MenuItem = { id: string; label: string; labelEn?: string | null; url: string };

const getMenus = cache(async (): Promise<MenuItem[]> => {
  try {
    return await prisma.menuItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  } catch {
    return [];
  }
});

export type SubMenuItem = { href: string; label: string };

/** หัวหน้าฝ่าย (ไม่รวมหัวหน้าสำนัก) → ลิงก์ไปหน้าโครงสร้างฝ่าย /personnel/[id] สำหรับ dropdown เมนูทำเนียบบุคลากร */
const getDepartments = cache(async () => {
  try {
    return await prisma.personnel.findMany({
      where: { isActive: true, isLead: false },
      orderBy: [{ sortOrder: "asc" }],
      select: { id: true, position: true, positionEn: true },
    });
  } catch {
    return [];
  }
});

/**
 * ข้อมูลส่วนหัว/ท้ายเว็บที่ใช้ร่วมกันทุกหน้า (cache ต่อ 1 request, มี fallback เมื่อ DB ยังไม่พร้อม)
 * - name / nameAlt: ชื่อเว็บตามภาษาที่แสดง / ชื่อในอีกภาษา
 * - logo: URL โลโก้ที่ตั้งไว้ (ไม่ได้ตั้ง → /logo.png)
 */
export const getLayoutData = cache(async () => {
  const [s, menus, { lang, t }, depts] = await Promise.all([getSiteSetting(), getMenus(), getI18n(), getDepartments()]);
  // ชื่อฝ่ายในเมนู: ตัดคำว่า "หัวหน้า" / "Head of" ออกจากตำแหน่ง เช่น "หัวหน้าฝ่ายอำนวยการ" → "ฝ่ายอำนวยการ"
  const departments = depts.map((d) => ({
    id: d.id,
    href: `/personnel/${d.id}`, // หน้าโครงสร้างบุคลากรของฝ่าย (ใช้ใน dropdown เมนู)
    label: (lang === "en" && deptNameEn(d.positionEn)) || deptName(d.position),
  }));
  const siteName = s?.siteName || SITE_FALLBACK.siteName;
  const siteNameEn = s ? s.siteNameEn : SITE_FALLBACK.siteNameEn;
  return {
    setting: s,
    lang,
    t,
    name: pick(lang, siteName, siteNameEn),
    nameAlt: lang === "en" ? siteName : siteNameEn || null,
    logo: safeHref(s?.logoUrl) ?? DEFAULT_LOGO,
    menus: menus.map((m) => ({ id: m.id, url: m.url, label: pick(lang, m.label, m.labelEn) })),
    langSwitcher: s?.langSwitcher ?? true,
    /** ฝ่ายต่าง ๆ → หน้าโครงสร้างฝ่าย (ใช้ใน dropdown เมนู และปุ่มบนหน้าแรก) */
    departments,
    /** เมนูย่อย (dropdown) ตาม URL ของเมนูหลัก */
    submenus: (departments.length
      ? { "/personnel": [{ href: "/personnel", label: t.personnelAll }, ...departments.map(({ href, label }) => ({ href, label }))] }
      : {}) as Record<string, SubMenuItem[]>,
  };
});
