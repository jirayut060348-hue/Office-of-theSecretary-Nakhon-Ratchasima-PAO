"use client";

import { useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/action";

/**
 * ฟอร์มที่เรียก Server Action แล้วแสดงผลในหน้าเดิม
 * - ผิดพลาด → แถบแดงด้านบน + ข้อมูลที่กรอกไว้ยังอยู่ครบ (ไม่ล้างฟอร์ม)
 * - สำเร็จ + มี message → แถบเขียว (ใช้กับหน้าที่ไม่ redirect เช่น ตั้งค่าเว็บ)
 * - ระหว่างบันทึก → ปุ่ม submit ถูกปิดไว้ กันกดซ้ำ
 */
export default function ActionForm({
  action,
  className,
  children,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  className?: string;
  children: React.ReactNode;
}) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    // ใช้ onSubmit แทน action={...} เพื่อไม่ให้ React ล้างค่าในฟอร์มหลังส่ง
    e.preventDefault();
    // ยังอัปโหลดรูปไม่เสร็จ → ยังไม่ส่ง (ไม่งั้นรูปที่กำลังอัปโหลดจะไม่ถูกบันทึก)
    if (e.currentTarget.querySelector('[data-uploading="true"]')) {
      setError("กรุณารอให้อัปโหลดรูปเสร็จก่อน แล้วกดบันทึกอีกครั้ง");
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const formData = new FormData(e.currentTarget);
    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const res = await action(formData);
        if (!res) return; // redirect แล้ว
        if (res.ok) {
          if (res.message) setSuccess(res.message);
        } else {
          setError(res.error);
          topRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch {
        setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง");
      }
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <div ref={topRef} />
      {/* ปิดทุกช่องระหว่างบันทึก (fieldset disabled) กันกดซ้ำ — สไตล์การ์ดอยู่ที่ fieldset */}
      <fieldset disabled={pending} className={`min-w-0 ${className ?? ""}`}>
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span aria-hidden>⚠</span>
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError("")} className="text-red-400 hover:text-red-600" aria-label="ปิด">×</button>
        </div>
      )}
      {success && (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span aria-hidden>✓</span>
          <span className="flex-1">{success}</span>
        </div>
      )}
      {children}
      {pending && <p className="text-xs text-brand-deep">กำลังบันทึก...</p>}
      </fieldset>
    </form>
  );
}
