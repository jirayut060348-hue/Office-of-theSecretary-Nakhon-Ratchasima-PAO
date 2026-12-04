"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";

export async function saveEService(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAdmin();
    const id = String(formData.get("id") || "");
    const data = {
      title: String(formData.get("title") || "").trim(),
      titleEn: String(formData.get("titleEn") || "").trim() || null,
      description: String(formData.get("description") || "").trim(),
      descriptionEn: String(formData.get("descriptionEn") || "").trim() || null,
      icon: String(formData.get("icon") || "💻").trim() || "💻",
      serviceUrl: readUrl(formData, "serviceUrl", "URL บริการ", { required: true })!,
      sortOrder: Number(formData.get("sortOrder") || 0),
      isActive: formData.get("isActive") === "on",
    };
    if (!data.title || !data.description || !data.serviceUrl)
      throw new Error("กรุณากรอกชื่อบริการ คำอธิบาย และ URL");
    if (!Number.isInteger(data.sortOrder)) throw new Error("ลำดับการแสดงต้องเป็นตัวเลขจำนวนเต็ม");

    if (id) await prisma.eService.update({ where: { id }, data });
    else await prisma.eService.create({ data });

    revalidatePath("/admin/eservice");
    revalidatePath("/eservice");
    redirect("/admin/eservice");
  });
}

export async function deleteEService(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAdmin();
    const id = String(formData.get("id") || "");
    if (id) {
      await prisma.eService.delete({ where: { id } });
      revalidatePath("/admin/eservice");
      revalidatePath("/eservice");
    }
  });
}
