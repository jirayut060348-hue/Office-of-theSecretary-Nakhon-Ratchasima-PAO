import { prisma } from "@/lib/prisma";
import type { DeptScope } from "@/lib/authz";

/**
 * "ฝ่าย" ในเว็บนี้ = หัวหน้าฝ่ายในทำเนียบบุคลากร (Personnel ที่ isLead = false)
 * กิจกรรม / เอกสาร / ระบบออนไลน์ ผูกกับฝ่ายผ่าน departmentId → แสดงในหน้า /departments/[id]
 */

/** ชื่อฝ่ายจากตำแหน่งหัวหน้า เช่น "หัวหน้าฝ่ายอำนวยการ" → "ฝ่ายอำนวยการ" */
export function deptName(position: string): string {
  return position.replace(/^หัวหน้า/, "").trim() || position;
}
export function deptNameEn(positionEn: string | null | undefined): string | null {
  return positionEn ? positionEn.replace(/^head of (the )?/i, "").trim() || positionEn : null;
}

/** ตัวเลือกฝ่ายสำหรับฟอร์มหลังบ้าน */
export async function getDepartmentOptions(): Promise<{ id: string; name: string }[]> {
  const rows = await prisma.personnel.findMany({
    where: { isLead: false },
    orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }],
    select: { id: true, position: true, isActive: true },
  });
  return rows.map((r) => ({ id: r.id, name: deptName(r.position) + (r.isActive ? "" : " (ซ่อนอยู่)") }));
}

/** อ่าน departmentId จากฟอร์ม — ว่าง = ไม่ระบุฝ่าย, ต้องเป็นหัวหน้าฝ่ายที่มีอยู่จริง */
export async function readDepartmentId(formData: FormData): Promise<string | null> {
  const id = String(formData.get("departmentId") || "").trim();
  if (!id) return null;
  const ok = await prisma.personnel.findFirst({ where: { id, isLead: false }, select: { id: true } });
  if (!ok) throw new Error("ฝ่ายที่เลือกไม่ถูกต้อง กรุณาเลือกใหม่");
  return id;
}

/**
 * ฝ่ายที่จะบันทึก — สมาชิกฝ่าย (MEMBER) ถูกบังคับเป็นฝ่ายของตัวเองเสมอ
 * (ไม่สนค่าที่ส่งมาจากฟอร์ม กันการแก้ HTML เพื่อเขียนลงฝ่ายอื่น)
 */
export async function resolveDepartmentId(scope: DeptScope, formData: FormData): Promise<string | null> {
  return scope.deptId ?? (await readDepartmentId(formData));
}

/** สมาชิกฝ่ายแก้/ลบได้เฉพาะรายการของฝ่ายตัวเอง — ไม่ใช่ของฝ่ายตัวเอง (หรือไม่มีอยู่) → error */
export function assertOwned(scope: DeptScope, row: { departmentId: string | null } | null): void {
  if (!row) throw new Error("ไม่พบรายการนี้ หรือคุณไม่มีสิทธิ์จัดการ");
  if (scope.deptId && row.departmentId !== scope.deptId)
    throw new Error("ไม่พบรายการนี้ หรือคุณไม่มีสิทธิ์จัดการ");
}
