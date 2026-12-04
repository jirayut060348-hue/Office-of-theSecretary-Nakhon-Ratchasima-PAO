"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAuth } from "@/lib/authz";
import { readUrl } from "@/lib/url";
import { parseDateTimeInput } from "@/lib/date";
import { runAction, type ActionResult } from "@/lib/action";
import { isFrequency, isShowOn } from "@/lib/popup";

function refresh() {
  revalidatePath("/admin/popups");
  revalidatePath("/", "layout"); // ป๊อปอัพอาจแสดงทุกหน้า
}

export async function savePopup(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");

    const startAt = parseDateTimeInput(String(formData.get("startAt") || ""));
    const endAt = parseDateTimeInput(String(formData.get("endAt") || ""));
    if (startAt === undefined) throw new Error("วันเวลาเริ่มแสดงไม่ถูกต้อง");
    if (endAt === undefined) throw new Error("วันเวลาสิ้นสุดไม่ถูกต้อง");
    if (startAt && endAt && endAt <= startAt) throw new Error("วันเวลาสิ้นสุดต้องอยู่หลังวันเวลาเริ่มแสดง");

    const showOn = String(formData.get("showOn") || "home");
    const frequency = String(formData.get("frequency") || "daily");
    if (!isShowOn(showOn)) throw new Error("หน้าที่แสดงไม่ถูกต้อง");
    if (!isFrequency(frequency)) throw new Error("ความถี่การแสดงไม่ถูกต้อง");

    const sortOrder = Number(formData.get("sortOrder") || 0);
    if (!Number.isInteger(sortOrder)) throw new Error("ลำดับการแสดงต้องเป็นตัวเลขจำนวนเต็ม");

    const title = String(formData.get("title") || "").trim().slice(0, 200) || null;
    const titleEn = String(formData.get("titleEn") || "").trim().slice(0, 200) || null;

    const data = {
      title,
      titleEn,
      imageUrl: readUrl(formData, "imageUrl", "รูปป๊อปอัพ", { required: true })!,
      linkUrl: readUrl(formData, "linkUrl", "ลิงก์เมื่อคลิกรูป"),
      linkNewTab: formData.get("linkNewTab") === "on",
      isEnabled: formData.get("isEnabled") === "on",
      startAt,
      endAt,
      showOn,
      frequency,
      sortOrder,
    };

    if (id) await prisma.popup.update({ where: { id }, data });
    else await prisma.popup.create({ data });

    refresh();
    redirect("/admin/popups");
  });
}

/** เปิด/ปิดป๊อปอัพจากหน้ารายการ */
export async function togglePopup(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");
    const p = await prisma.popup.findUnique({ where: { id }, select: { isEnabled: true } });
    if (!p) throw new Error("ไม่พบป๊อปอัพนี้ (อาจถูกลบไปแล้ว) กรุณารีเฟรชหน้า");
    await prisma.popup.update({ where: { id }, data: { isEnabled: !p.isEnabled } });
    refresh();
  });
}

export async function deletePopup(formData: FormData): Promise<ActionResult> {
  return runAction(async () => {
    await assertAuth();
    const id = String(formData.get("id") || "");
    if (id) {
      await prisma.popup.delete({ where: { id } });
      refresh();
    }
  });
}
