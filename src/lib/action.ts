import { unstable_rethrow } from "next/navigation";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

export async function runAction(fn: () => Promise<void | string>): Promise<ActionResult> {
  try {
    const message = await fn();
    return { ok: true, message: message || undefined };
  } catch (e) {
    unstable_rethrow(e);

    const err = e as { name?: string; code?: string; message?: string };
    if (err?.code === "P2025") return { ok: false, error: "ไม่พบข้อมูลนี้ (อาจถูกลบไปแล้ว) กรุณารีเฟรชหน้า" };
    if (err?.code === "P2002") return { ok: false, error: "ข้อมูลนี้ซ้ำกับที่มีอยู่แล้ว" };

    if (e instanceof Error && e.name === "Error" && e.message) {
      return { ok: false, error: e.message };
    }

    console.error("[action] unexpected error:", e);
    return { ok: false, error: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" };
  }
}
