"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertDeptScope } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { parseDateInput, toDateInput } from "@/lib/date";
import { runAction, type ActionResult } from "@/lib/action";
import { assertOwned, resolveDepartmentId } from "@/lib/departments";

export async function saveDocument(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    const scope = await assertDeptScope("documents");
    const id = String(formData.get("id") || "");
    const existing = id ? await prisma.document.findUnique({ where: { id }, select: { departmentId: true, publishedAt: true } }) : null;
    if (id) assertOwned(scope, existing);

    const dateRaw = String(formData.get("publishedAt") || "").trim();
    const publishedAt = !dateRaw
      ? existing?.publishedAt ?? new Date()
      : existing && toDateInput(existing.publishedAt) === dateRaw
        ? existing.publishedAt
        : parseDateInput(dateRaw);
    if (!publishedAt) throw new Error("วันที่เผยแพร่ไม่ถูกต้อง");
    const data = {
      title: String(formData.get("title") || "").trim(),
      titleEn: String(formData.get("titleEn") || "").trim() || null,
      category: String(formData.get("category") || "").trim(),
      fileUrl: readUrl(formData, "fileUrl", "URL ไฟล์เอกสาร", { required: true })!,
      fileType: String(formData.get("fileType") || "PDF").trim() || "PDF",
      fileSize: String(formData.get("fileSize") || "").trim() || null,
      publishedAt,
      sortOrder: Number(formData.get("sortOrder") || 0),
      isActive: formData.get("isActive") === "on",
      departmentId: await resolveDepartmentId(scope, formData),
    };
    if (!data.title || !data.category || !data.fileUrl)
      throw new Error("กรุณากรอกชื่อเอกสาร หมวด และไฟล์");
    if (!Number.isInteger(data.sortOrder)) throw new Error("ลำดับการแสดงต้องเป็นตัวเลขจำนวนเต็ม");

    if (id) await prisma.document.update({ where: { id }, data });
    else await prisma.document.create({ data });

    revalidatePath("/admin/documents");
    revalidatePath("/documents");
    revalidatePath("/departments", "layout");
    redirect("/admin/documents");
  });
}

export async function deleteDocument(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    const scope = await assertDeptScope("documents");
    const id = String(formData.get("id") || "");
    if (id) {
      assertOwned(scope, await prisma.document.findUnique({ where: { id }, select: { departmentId: true } }));
      await prisma.document.delete({ where: { id } });
      revalidatePath("/admin/documents");
      revalidatePath("/documents");
      revalidatePath("/departments", "layout");
    }
  });
}
