"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertDeptScope } from "@/lib/authz";
import { isSafeUrl } from "@/lib/url";
import { parseDateInput } from "@/lib/date";
import { runAction, type ActionResult } from "@/lib/action";
import { assertOwned, resolveDepartmentId } from "@/lib/departments";

function parseGallery(raw: string): string[] {
  try {
    const arr = JSON.parse(raw);
    // เก็บเฉพาะ URL ที่ปลอดภัย (http/https หรือ path ภายในเว็บ)
    return Array.isArray(arr)
      ? arr
          .filter((x): x is string => typeof x === "string" && isSafeUrl(x))
          .filter((v, i, a) => a.indexOf(v) === i)
          .slice(0, 30)
      : [];
  } catch {
    return [];
  }
}

export async function saveActivity(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    const scope = await assertDeptScope("activities");

    const id = String(formData.get("id") || "");
    if (id) assertOwned(scope, await prisma.activity.findUnique({ where: { id }, select: { departmentId: true } }));
    const dateRaw = String(formData.get("eventDate") || "").trim();
    const gallery = parseGallery(String(formData.get("gallery") || "[]"));

    // วันที่จัดกิจกรรม — เจ้าหน้าที่/ผู้ดูแลกำหนดเอง (เวลาไทย)
    if (!dateRaw) throw new Error("กรุณาเลือกวันที่จัดกิจกรรม");
    const eventDate = parseDateInput(dateRaw);
    if (!eventDate) throw new Error("วันที่จัดกิจกรรมไม่ถูกต้อง");

    const data = {
      title: String(formData.get("title") || "").trim(),
      titleEn: String(formData.get("titleEn") || "").trim() || null,
      description: String(formData.get("description") || "").trim(),
      descriptionEn: String(formData.get("descriptionEn") || "").trim() || null,
      location: String(formData.get("location") || "").trim() || null,
      imageUrl: gallery[0] ?? null, // รูปแรก = รูปปก
      eventDate,
      isActive: formData.get("isActive") === "on",
      departmentId: await resolveDepartmentId(scope, formData),
    };

    if (!data.title || !data.description) throw new Error("กรุณากรอกหัวข้อและเนื้อหา");

    const images = gallery.map((url, idx) => ({ imageUrl: url, sortOrder: idx }));
    if (id) {
      // ทำใน transaction: แก้กิจกรรม + แทนที่แกลเลอรีทั้งชุด (พังกลางทางจะไม่ทำให้รูปหาย)
      await prisma.$transaction([
        prisma.activity.update({ where: { id }, data }),
        prisma.activityImage.deleteMany({ where: { activityId: id } }),
        prisma.activityImage.createMany({ data: images.map((img) => ({ ...img, activityId: id })) }),
      ]);
    } else {
      await prisma.activity.create({ data: { ...data, images: { create: images } } });
    }

    revalidatePath("/admin/activities");
    revalidatePath("/activities", "layout");
    revalidatePath("/");
    revalidatePath("/departments", "layout");
    redirect("/admin/activities");
  });
}

export async function deleteActivity(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    const scope = await assertDeptScope("activities");
    const id = String(formData.get("id") || "");
    if (id) {
      assertOwned(scope, await prisma.activity.findUnique({ where: { id }, select: { departmentId: true } }));
      await prisma.activity.delete({ where: { id } });
      revalidatePath("/admin/activities");
      revalidatePath("/activities", "layout");
      revalidatePath("/");
      revalidatePath("/departments", "layout");
    }
  });
}
