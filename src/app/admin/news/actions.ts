"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAuth } from "@/lib/authz";
import { isSafeUrl } from "@/lib/url";
import { parseDateInput } from "@/lib/date";
import { runAction, type ActionResult } from "@/lib/action";
import { readDepartmentId } from "@/lib/departments";

/** แกลเลอรีจากฟอร์ม (JSON array) — เก็บเฉพาะ URL ที่ปลอดภัย ไม่ซ้ำ สูงสุด 30 รูป */
function parseGallery(raw: string): string[] {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x): x is string => typeof x === "string" && isSafeUrl(x))
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 30);
  } catch {
    return [];
  }
}

export async function saveNews(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();

    const id = String(formData.get("id") || "");
    const gallery = parseGallery(String(formData.get("gallery") || "[]"));

    // วันที่ข่าว — เจ้าหน้าที่/ผู้ดูแลกำหนดเอง (เวลาไทย)
    const dateRaw = String(formData.get("publishedAt") || "").trim();
    if (!dateRaw) throw new Error("กรุณาเลือกวันที่ข่าว");
    const publishedAt = parseDateInput(dateRaw);
    if (!publishedAt) throw new Error("วันที่ข่าวไม่ถูกต้อง");

    const data = {
      publishedAt,
      title: String(formData.get("title") || "").trim(),
      titleEn: String(formData.get("titleEn") || "").trim() || null,
      content: String(formData.get("content") || "").trim(),
      contentEn: String(formData.get("contentEn") || "").trim() || null,
      imageUrl: gallery[0] ?? null, // รูปแรก = รูปปก
      isActive: formData.get("isActive") === "on",
      departmentId: await readDepartmentId(formData),
    };

    if (!data.title || !data.content) {
      throw new Error("กรุณากรอกหัวข้อและเนื้อหา");
    }

    const images = gallery.map((url, idx) => ({ imageUrl: url, sortOrder: idx }));
    if (id) {
      // ทำใน transaction: แก้ข่าว + แทนที่แกลเลอรีทั้งชุด (พังกลางทางจะไม่ทำให้รูปหาย)
      await prisma.$transaction([
        prisma.news.update({ where: { id }, data }),
        prisma.newsImage.deleteMany({ where: { newsId: id } }),
        prisma.newsImage.createMany({ data: images.map((img) => ({ ...img, newsId: id })) }),
      ]);
    } else {
      await prisma.news.create({ data: { ...data, images: { create: images } } });
    }

    revalidatePath("/admin/news");
    revalidatePath("/news", "layout");
    revalidatePath("/");
    revalidatePath("/departments", "layout");
    redirect("/admin/news");
  });
}

export async function deleteNews(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");
    if (id) {
      await prisma.news.delete({ where: { id } });
      revalidatePath("/admin/news");
      revalidatePath("/news", "layout");
      revalidatePath("/");
    }
  });
}
