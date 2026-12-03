import { unstable_rethrow } from "next/navigation";

/** ผลลัพธ์ที่ Server Action ส่งกลับไปให้ฟอร์ม (แทนการ throw ซึ่งจะกลายเป็นหน้า error) */
export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

/**
 * ครอบการทำงานของ Server Action:
 * - สำเร็จ → { ok: true }
 * - throw new Error("ข้อความ") → { ok: false, error: "ข้อความ" } ให้ฟอร์มแสดงในหน้าเดิม
 * - error จากระบบ (เช่น Prisma) → ข้อความทั่วไป ไม่เปิดเผยรายละเอียดภายใน
 * - redirect()/notFound() ของ Next ถูกส่งต่อตามปกติ
 */
export async function runAction(fn: () => Promise<void | string>): Promise<ActionResult> {
  try {
    const message = await fn();
    return { ok: true, message: message || undefined };
  } catch (e) {
    unstable_rethrow(e); // ให้ redirect() ทำงานต่อได้

    const err = e as { name?: string; code?: string; message?: string };
    // Prisma: ไม่พบแถวที่จะแก้/ลบ (อาจถูกลบไปแล้ว)
    if (err?.code === "P2025") return { ok: false, error: "ไม่พบข้อมูลนี้ (อาจถูกลบไปแล้ว) กรุณารีเฟรชหน้า" };
    // Prisma: ข้อมูลซ้ำกับที่มีอยู่
    if (err?.code === "P2002") return { ok: false, error: "ข้อมูลนี้ซ้ำกับที่มีอยู่แล้ว" };

    // error ที่เราตั้งใจ throw เอง (Error ธรรมดา) → แสดงข้อความให้ผู้ใช้เห็น
    if (e instanceof Error && e.name === "Error" && e.message) {
      return { ok: false, error: e.message };
    }

    console.error("[action] unexpected error:", e);
    return { ok: false, error: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" };
  }
}
