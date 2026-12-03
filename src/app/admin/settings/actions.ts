"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/authz";
import { extractIframeSrc, readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";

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

    const data = {
      siteName: String(formData.get("siteName") || "").trim(),
      siteNameEn: String(formData.get("siteNameEn") || "").trim() || null,
      description: String(formData.get("description") || "").trim() || null,
      logoUrl: readUrl(formData, "logoUrl", "โลโก้เว็บ"),
      primaryColor: String(formData.get("primaryColor") || "#1e40af").trim(),
      address: String(formData.get("address") || "").trim() || null,
      phone: String(formData.get("phone") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      facebookUrl: readUrl(formData, "facebookUrl", "ลิงก์ Facebook"),
      mapEmbedUrl: readUrl(formData, "mapEmbedUrl", "ลิงก์แผนที่ Google Maps", { httpsOnly: true }),
      officeHours: text("officeHours", 200),
      footerCredit: text("footerCredit", 200),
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
