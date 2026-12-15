"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";
import { readDepartmentId } from "@/lib/departments";

export async function saveSystem(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAdmin();
    const id = String(formData.get("id") || "");
    const data = {
      name: String(formData.get("name") || "").trim(),
      nameEn: String(formData.get("nameEn") || "").trim() || null,
      iconUrl: readUrl(formData, "iconUrl", "ไอคอน/โลโก้"),
      systemUrl: readUrl(formData, "systemUrl", "URL ระบบ", { required: true })!,
      sortOrder: Number(formData.get("sortOrder") || 0),
      isActive: formData.get("isActive") === "on",
      departmentId: await readDepartmentId(formData),
    };
    if (!data.name || !data.systemUrl) throw new Error("กรุณากรอกชื่อและ URL");
    if (!Number.isInteger(data.sortOrder)) throw new Error("ลำดับการแสดงต้องเป็นตัวเลขจำนวนเต็ม");

    if (id) await prisma.onlineSystem.update({ where: { id }, data });
    else await prisma.onlineSystem.create({ data });

    revalidatePath("/admin/systems");
    revalidatePath("/");
    revalidatePath("/departments", "layout");
    redirect("/admin/systems");
  });
}

export async function deleteSystem(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAdmin();
    const id = String(formData.get("id") || "");
    if (id) {
      await prisma.onlineSystem.delete({ where: { id } });
      revalidatePath("/admin/systems");
      revalidatePath("/");
    }
  });
}
