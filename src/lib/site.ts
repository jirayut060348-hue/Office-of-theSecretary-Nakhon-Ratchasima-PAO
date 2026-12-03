import { prisma } from "@/lib/prisma";

export const SITE_FALLBACK = {
  siteName: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  siteNameEn: "Office of the Secretary, Nakhon Ratchasima PAO",
};

/** ดึงข้อมูลส่วนหัว/เมนู ใช้ร่วมกันทุกหน้า (มี fallback เมื่อ DB ยังไม่พร้อม) */
export async function getLayoutData() {
  try {
    const [setting, menus] = await Promise.all([
      prisma.siteSetting.findFirst(),
      prisma.menuItem.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);
    return { setting: setting ?? SITE_FALLBACK, menus };
  } catch {
    return { setting: SITE_FALLBACK, menus: [] as { id: string; label: string; url: string }[] };
  }
}
