"use client";

import { useTransition } from "react";
import type { ActionResult } from "@/lib/action";

/** สวิตช์เปิด/ปิดในหน้ารายการ — เรียก Server Action แล้วหน้าจะรีเฟรชเอง */
export default function ToggleButton({
  action,
  id,
  enabled,
  label,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  id: string;
  enabled: boolean;
  label: string; // ชื่อรายการ สำหรับโปรแกรมอ่านหน้าจอ
}) {
  const [pending, start] = useTransition();

  function onClick() {
    const fd = new FormData();
    fd.set("id", id);
    start(async () => {
      try {
        const res = await action(fd);
        if (res && !res.ok) window.alert(res.error);
      } catch {
        window.alert("บันทึกไม่สำเร็จ — เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่");
      }
    });
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={`เปิดใช้งาน ${label}`}
      onClick={onClick}
      disabled={pending}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${enabled ? "bg-green-600" : "bg-slate-300"}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}
