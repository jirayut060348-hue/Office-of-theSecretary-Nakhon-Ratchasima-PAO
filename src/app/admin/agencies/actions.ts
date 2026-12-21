"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAuth } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { readCardSize, readImageFit } from "@/lib/cardLayout";
import { runAction, type ActionResult } from "@/lib/action";

export async function saveAgency(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");
    const data = {
      name: String(formData.get("name") || "").trim(),
      nameEn: String(formData.get("nameEn") || "").trim() || null,
      imageUrl: readUrl(formData, "imageUrl", "โลโก้หน่วยงาน"),
      cardSize: readCardSize(formData),
      imageFit: readImageFit(formData),
      websiteUrl: readUrl(formData, "websiteUrl", "เว็บไซต์", { required: true })!,
      sortOrder: Number(formData.get("sortOrder") || 0),
      isActive: formData.get("isActive") === "on",
    };
    if (!data.name || !data.websiteUrl) throw new Error("กรุณากรอกชื่อและเว็บไซต์");
    if (!Number.isInteger(data.sortOrder)) throw new Error("ลำดับการแสดงต้องเป็นตัวเลขจำนวนเต็ม");

    if (id) await prisma.agency.update({ where: { id }, data });
    else await prisma.agency.create({ data });

    revalidatePath("/admin/agencies");
    revalidatePath("/");
    redirect("/admin/agencies");
  });
}

export async function deleteAgency(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");
    if (id) {
      await prisma.agency.delete({ where: { id } });
      revalidatePath("/admin/agencies");
      revalidatePath("/");
    }
  });
}
