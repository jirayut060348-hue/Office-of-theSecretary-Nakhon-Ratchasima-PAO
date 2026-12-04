"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/authz";
import { extractIframeSrc, readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";
import { CUSTOM_THEME, DEFAULT_THEME, THEME_PRESETS, isHexColor } from "@/lib/themes";
import { isLang } from "@/lib/i18n";

export async function saveSettings(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAdmin();

    /** ข้อความจากฟอร์ม: ตัดช่องว่าง, จำกัดความยาว, ว่าง → null */
    const text = (field: string, max: number) => {
      const v = String(formData.get(field) || "").replace(/\r\n/g, "\n").trim();
      if (v.length > max) throw new Error(`ข้อความยาวเกินกำหนด (${max.toLocaleString()} ตัวอักษร)`);
      return v || null;
    };

    // รองรับการวางโค้ด <iframe> ของ Google Maps ทั้งก้อน → ดึงเฉพาะ src
    formData.set("mapEmbedUrl", extractIframeSrc(String(formData.get("mapEmbedUrl") || "")));

    // ธีม: ต้องเป็นธีมที่มีอยู่จริง หรือ "custom" พร้อมรหัสสี #RRGGBB
    const theme = String(formData.get("theme") || DEFAULT_THEME);
    if (theme !== CUSTOM_THEME && !THEME_PRESETS.some((t) => t.id === theme)) throw new Error("ธีมที่เลือกไม่ถูกต้อง");
    const primaryColor = String(formData.get("primaryColor") || "").trim().toLowerCase();
    if (theme === CUSTOM_THEME && !isHexColor(primaryColor)) throw new Error("รหัสสีของธีมกำหนดเองต้องเป็นรูปแบบ #RRGGBB เช่น #1d4ed8");

    const defaultLang = String(formData.get("defaultLang") || "th");
    if (!isLang(defaultLang)) throw new Error("ภาษาเริ่มต้นไม่ถูกต้อง");

    const data = {
      siteName: text("siteName", 200) ?? "",
      siteNameEn: text("siteNameEn", 200),
      description: text("description", 500),
      descriptionEn: text("descriptionEn", 500),
      logoUrl: readUrl(formData, "logoUrl", "โลโก้เว็บ"),
      headerImageUrl: readUrl(formData, "headerImageUrl", "รูปพื้นหลังส่วนหัว"),
      faviconUrl: readUrl(formData, "faviconUrl", "Favicon"),
      theme,
      ...(isHexColor(primaryColor) ? { primaryColor } : {}),
      defaultLang,
      langSwitcher: formData.get("langSwitcher") === "on",
      address: text("address", 500),
      addressEn: text("addressEn", 500),
      phone: String(formData.get("phone") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      facebookUrl: readUrl(formData, "facebookUrl", "ลิงก์ Facebook"),
      mapEmbedUrl: readUrl(formData, "mapEmbedUrl", "ลิงก์แผนที่ Google Maps", { httpsOnly: true }),
      officeHours: text("officeHours", 200),
      officeHoursEn: text("officeHoursEn", 200),
      footerCredit: text("footerCredit", 200),
      footerCreditEn: text("footerCreditEn", 200),
      privacyPolicy: text("privacyPolicy", 50000),
      termsOfService: text("termsOfService", 50000),
      // ตัวเลขสถิติ: เก็บเฉพาะแถวที่กรอกครบทั้งตัวเลขและคำอธิบาย
      stats: Array.from({ length: 6 }, (_, i) => ({
        value: String(formData.get(`stat_value_${i}`) || "").trim().slice(0, 20),
        label: String(formData.get(`stat_label_${i}`) || "").trim().slice(0, 60),
      })).filter((x) => x.value && x.label),
    };

    for (let i = 0; i < 6; i++) {
      const v = String(formData.get(`stat_value_${i}`) || "").trim();
      const l = String(formData.get(`stat_label_${i}`) || "").trim();
      if (!!v !== !!l) throw new Error(`ตัวเลขสถิติช่องที่ ${i + 1}: กรุณากรอกทั้งตัวเลขและคำอธิบาย (หรือเว้นว่างทั้งคู่)`);
    }

    if (!data.siteName) throw new Error("กรุณากรอกชื่อเว็บไซต์");

    const existing = await prisma.siteSetting.findFirst();
    if (existing) {
      await prisma.siteSetting.update({ where: { id: existing.id }, data });
    } else {
      await prisma.siteSetting.create({ data });
    }

    revalidatePath("/admin/settings");
    revalidatePath("/", "layout");
    return "บันทึกการตั้งค่าเรียบร้อยแล้ว";
  });
}
