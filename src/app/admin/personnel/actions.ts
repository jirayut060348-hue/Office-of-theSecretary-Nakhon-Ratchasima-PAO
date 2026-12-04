"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin, assertAuth } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";

export async function savePersonnel(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");
    const data = {
      name: String(formData.get("name") || "").trim(),
      nameEn: String(formData.get("nameEn") || "").trim() || null,
      position: String(formData.get("position") || "").trim(),
      positionEn: String(formData.get("positionEn") || "").trim() || null,
      department: String(formData.get("department") || "").trim(),
      photoUrl: readUrl(formData, "photoUrl", "รูปภาพบุคลากร"),
      structureTitle: String(formData.get("structureTitle") || "").trim() || null,
      structureTitleEn: String(formData.get("structureTitleEn") || "").trim() || null,
      structureImageUrl: readUrl(formData, "structureImageUrl", "รูปผังโครงสร้าง"),
      isLead: formData.get("isLead") === "on",
      sortOrder: Number(formData.get("sortOrder") || 0),
      isActive: formData.get("isActive") === "on",
    };
    if (!data.name || !data.position || !data.department)
      throw new Error("กรุณากรอกชื่อ ตำแหน่ง และฝ่าย");
    if (!Number.isInteger(data.sortOrder)) throw new Error("ลำดับการแสดงต้องเป็นตัวเลขจำนวนเต็ม");

    if (id) await prisma.personnel.update({ where: { id }, data });
    else await prisma.personnel.create({ data });

    revalidatePath("/admin/personnel");
    revalidatePath("/personnel", "layout");
    redirect("/admin/personnel");
  });
}

export async function deletePersonnel(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAdmin(); // สมาชิกแก้ไขได้ แต่ลบไม่ได้
    const id = String(formData.get("id") || "");
    if (id) {
      await prisma.personnel.delete({ where: { id } });
      revalidatePath("/admin/personnel");
      revalidatePath("/personnel");
    }
  });
}
