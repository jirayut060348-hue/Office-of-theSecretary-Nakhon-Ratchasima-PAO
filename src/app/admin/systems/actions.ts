"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertDeptScope } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";
import { assertOwned, resolveDepartmentId } from "@/lib/departments";

export async function saveSystem(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    const scope = await assertDeptScope("systems");
    const id = String(formData.get("id") || "");
    if (id) assertOwned(scope, await prisma.onlineSystem.findUnique({ where: { id }, select: { departmentId: true } }));

    const data = {
      name: String(formData.get("name") || "").trim(),
      nameEn: String(formData.get("nameEn") || "").trim() || null,
      iconUrl: readUrl(formData, "iconUrl", "ไอคอน/โลโก้"),
      cardSize: ["sm", "md", "lg"].includes(String(formData.get("cardSize"))) ? String(formData.get("cardSize")) : "sm",
      systemUrl: readUrl(formData, "systemUrl", "URL ระบบ", { required: true })!,
      sortOrder: Number(formData.get("sortOrder") || 0),
      isActive: formData.get("isActive") === "on",
      departmentId: await resolveDepartmentId(scope, formData),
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
    const scope = await assertDeptScope("systems");
    const id = String(formData.get("id") || "");
    if (id) {
      assertOwned(scope, await prisma.onlineSystem.findUnique({ where: { id }, select: { departmentId: true } }));
      await prisma.onlineSystem.delete({ where: { id } });
      revalidatePath("/admin/systems");
      revalidatePath("/");
      revalidatePath("/departments", "layout");
    }
  });
}
