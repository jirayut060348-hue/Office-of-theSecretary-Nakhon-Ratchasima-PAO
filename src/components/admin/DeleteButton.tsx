"use client";

import { useTransition } from "react";
import type { ActionResult } from "@/lib/action";

export default function DeleteButton({
  action,
  id,
  label,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  id: string;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    const what = label ? `"${label}"` : "รายการนี้";
    if (!window.confirm(`ยืนยันการลบ ${what} ?\nลบแล้วกู้คืนไม่ได้`)) return;

    const fd = new FormData();
    fd.set("id", id);
    startTransition(async () => {
      try {
        const res = await action(fd);
        if (res && !res.ok) window.alert(res.error);
      } catch {
        window.alert("ลบไม่สำเร็จ — เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่");
      }
    });
  }

  return (
    <button type="button" onClick={onClick} disabled={pending} className="text-red-600 hover:underline disabled:opacity-50">
      {pending ? "กำลังลบ..." : "ลบ"}
    </button>
  );
}
