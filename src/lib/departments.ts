import { prisma } from "@/lib/prisma";
import type { DeptScope } from "@/lib/authz";

export function deptName(position: string): string {
  return position.replace(/^หัวหน้า/, "").trim() || position;
}
export function deptNameEn(positionEn: string | null | undefined): string | null {
  return positionEn ? positionEn.replace(/^head of (the )?/i, "").trim() || positionEn : null;
}

export async function getDepartmentOptions(): Promise<{ id: string; name: string }[]> {
  const rows = await prisma.personnel.findMany({
    where: { isLead: false },
    orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }],
    select: { id: true, position: true, isActive: true },
  });
  return rows.map((r) => ({ id: r.id, name: deptName(r.position) + (r.isActive ? "" : " (ซ่อนอยู่)") }));
}

export async function readDepartmentId(formData: FormData): Promise<string | null> {
  const id = String(formData.get("departmentId") || "").trim();
  if (!id) return null;
  const ok = await prisma.personnel.findFirst({ where: { id, isLead: false }, select: { id: true } });
  if (!ok) throw new Error("ฝ่ายที่เลือกไม่ถูกต้อง กรุณาเลือกใหม่");
  return id;
}

export async function resolveDepartmentId(scope: DeptScope, formData: FormData): Promise<string | null> {
  return scope.deptId ?? (await readDepartmentId(formData));
}

export function assertOwned(scope: DeptScope, row: { departmentId: string | null } | null): void {
  if (!row) throw new Error("ไม่พบรายการนี้ หรือคุณไม่มีสิทธิ์จัดการ");
  if (scope.deptId && row.departmentId !== scope.deptId)
    throw new Error("ไม่พบรายการนี้ หรือคุณไม่มีสิทธิ์จัดการ");
}
