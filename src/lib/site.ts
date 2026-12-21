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

export const getLayoutData = cache(async () => {
  const [s, menus, { lang, t }, depts] = await Promise.all([getSiteSetting(), getMenus(), getI18n(), getDepartments()]);
  const departments = depts.map((d) => ({
    id: d.id,
    href: `/personnel/${d.id}`,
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
    departments,
    submenus: (departments.length
      ? { "/personnel": [{ href: "/personnel", label: t.personnelAll }, ...departments.map(({ href, label }) => ({ href, label }))] }
      : {}) as Record<string, SubMenuItem[]>,
  };
});
