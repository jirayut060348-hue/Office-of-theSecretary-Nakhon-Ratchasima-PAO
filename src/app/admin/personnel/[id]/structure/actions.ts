"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAuth } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { runAction, type ActionResult } from "@/lib/action";

// ผังโครงสร้างฝ่าย — ผู้ดูแลระบบและสมาชิกที่ล็อกอินแก้ไขได้เหมือนกัน

const text = (fd: FormData, key: string) => String(fd.get(key) || "").trim();
const textOrNull = (fd: FormData, key: string) => text(fd, key) || null;

function refresh(personnelId: string) {
  revalidatePath(`/admin/personnel/${personnelId}/structure`);
  revalidatePath("/admin/personnel");
  revalidatePath(`/personnel/${personnelId}`);
}

/** หัวข้อผัง + ลบรูปผังแบบเดิม (ถ้าติ๊ก) */
export async function saveStructureInfo(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const personnelId = text(formData, "personnelId");
    if (!personnelId) throw new Error("ไม่พบบุคลากร");
    await prisma.personnel.update({
      where: { id: personnelId },
      data: {
        structureTitle: textOrNull(formData, "structureTitle"),
        structureTitleEn: textOrNull(formData, "structureTitleEn"),
        ...(formData.get("removeOldImage") === "on" ? { structureImageUrl: null } : {}),
      },
    });
    refresh(personnelId);
    return "บันทึกหัวข้อแล้ว";
  });
}

/** เพิ่ม/แก้ไขคนในผัง */
export async function saveStructureMember(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const personnelId = text(formData, "personnelId");
    const id = text(formData, "id");
    const data = {
      name: text(formData, "name"),
      nameEn: textOrNull(formData, "nameEn"),
      position: textOrNull(formData, "position"),
      positionEn: textOrNull(formData, "positionEn"),
      photoUrl: readUrl(formData, "photoUrl", "รูปโปรไฟล์"),
      section: textOrNull(formData, "section"),
      sectionEn: textOrNull(formData, "sectionEn"),
      level: Number(formData.get("level") || 2),
      sortOrder: Number(formData.get("sortOrder") || 0),
    };
    if (!personnelId) throw new Error("ไม่พบบุคลากร");
    if (!data.name) throw new Error("กรุณากรอกชื่อ-สกุล");
    if (!Number.isInteger(data.level) || data.level < 1 || data.level > 5) throw new Error("ชั้นในผังต้องเป็น 1–5");
    if (!Number.isInteger(data.sortOrder)) throw new Error("ลำดับต้องเป็นตัวเลขจำนวนเต็ม");

    if (id) {
      // แก้ได้เฉพาะคนที่อยู่ในผังของบุคลากรคนนี้
      const { count } = await prisma.structureMember.updateMany({ where: { id, personnelId }, data });
      if (count === 0) throw new Error("ไม่พบรายชื่อนี้ในผัง");
    } else {
      await prisma.structureMember.create({ data: { ...data, personnelId } });
    }

    refresh(personnelId);
    redirect(`/admin/personnel/${personnelId}/structure`);
  });
}

export async function deleteStructureMember(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = text(formData, "id");
    if (!id) return;
    const m = await prisma.structureMember.delete({ where: { id } });
    refresh(m.personnelId);
  });
}
