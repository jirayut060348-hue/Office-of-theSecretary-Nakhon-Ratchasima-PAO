import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deptName } from "@/lib/departments";

/**
 * บทบาท (role)
 * - ADMIN  : ผู้ดูแลระบบ — ทำได้ทุกอย่าง
 * - EDITOR : เจ้าหน้าที่ — จัดการเนื้อหาทั่วไป (ข่าว กิจกรรม เอกสาร บุคลากร หน่วยงาน ป๊อปอัพ) ได้ทุกฝ่าย
 * - MEMBER : สมาชิกฝ่าย — จัดการ "กิจกรรม / เอกสาร / ระบบออนไลน์" ได้เฉพาะของฝ่ายตัวเองเท่านั้น
 */
export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  departmentId: string | null;
  departmentName: string | null;
};

/**
 * ดึงผู้ใช้ปัจจุบัน "จากฐานข้อมูล" (ไม่เชื่อค่าใน JWT)
 * - JWT ใช้บอกแค่ว่าเป็นใคร (id) ส่วนสิทธิ์/สถานะ/ฝ่ายต้องอ่านจาก DB ทุกครั้ง
 * - ถูกลบ / ถูกปิดการใช้งาน → ถือว่าไม่ได้ล็อกอิน (undefined)
 * - ถูกเปลี่ยนสิทธิ์หรือย้ายฝ่าย → มีผลทันทีโดยไม่ต้องล็อกอินใหม่
 * ใช้ cache() เพื่อให้ query แค่ครั้งเดียวต่อ 1 request
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | undefined> => {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) return undefined;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      departmentId: true,
      department: { select: { position: true } },
    },
  });
  if (!user || !user.isActive) return undefined;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    departmentId: user.role === "MEMBER" ? user.departmentId : null,
    departmentName: user.role === "MEMBER" && user.department ? deptName(user.department.position) : null,
  };
});

export function isAdmin(user?: SessionUser): boolean {
  return user?.role === "ADMIN";
}
export function isMember(user?: SessionUser): boolean {
  return user?.role === "MEMBER";
}

export function roleLabel(role: string, departmentName?: string | null): string {
  if (role === "ADMIN") return "ผู้ดูแลระบบ";
  if (role === "MEMBER") return departmentName ? `สมาชิก${departmentName}` : "สมาชิกฝ่าย (ยังไม่กำหนดฝ่าย)";
  return "เจ้าหน้าที่ (ทุกฝ่าย)";
}

// ---------------------------------------------------------------------
//  หน้า (Server Component)
// ---------------------------------------------------------------------

/** ต้องล็อกอิน (บัญชียังเปิดใช้งานอยู่) — ทุกบทบาท */
export async function requireUserPage(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** ไม่ใช่ ADMIN → เด้งกลับ /admin */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await requireUserPage();
  if (user.role !== "ADMIN") redirect("/admin");
  return user;
}

/** หน้าเนื้อหาทั่วไป (ข่าว บุคลากร หน่วยงาน ป๊อปอัพ) — ADMIN / EDITOR เท่านั้น สมาชิกฝ่ายเด้งกลับ /admin */
export async function requireStaffPage(): Promise<SessionUser> {
  const user = await requireUserPage();
  if (user.role === "MEMBER") redirect("/admin");
  return user;
}

// ---------------------------------------------------------------------
//  Server Action / API
// ---------------------------------------------------------------------

/**
 * ต้องล็อกอินเป็น ADMIN หรือ EDITOR
 * (สมาชิกฝ่ายใช้ไม่ได้ — ส่วนที่สมาชิกฝ่ายทำได้ ใช้ assertDeptScope แทน)
 */
export async function assertAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("ไม่ได้รับอนุญาต");
  if (user.role === "MEMBER") throw new Error("บัญชีสมาชิกฝ่ายไม่มีสิทธิ์ในส่วนนี้");
  return user;
}

/** ต้องเป็น ADMIN เท่านั้น */
export async function assertAdmin(): Promise<SessionUser> {
  const user = await assertAuth();
  if (user.role !== "ADMIN") throw new Error("เฉพาะผู้ดูแลระบบเท่านั้น");
  return user;
}

// ---------------------------------------------------------------------
//  ขอบเขตตามฝ่าย — กิจกรรม / เอกสาร / ระบบออนไลน์
// ---------------------------------------------------------------------

export type DeptSection = "activities" | "documents" | "systems";

/** deptId = null → ไม่จำกัดฝ่าย (ADMIN/EDITOR), มีค่า → จำกัดเฉพาะฝ่ายนั้น (MEMBER) */
export type DeptScope = { user: SessionUser; deptId: string | null };

function scopeOf(user: SessionUser | undefined, section: DeptSection): DeptScope | string {
  if (!user) return "ไม่ได้รับอนุญาต";
  if (user.role === "ADMIN") return { user, deptId: null };
  if (user.role === "EDITOR") {
    // ระบบออนไลน์ของ EDITOR ยังเป็นเฉพาะ ADMIN เหมือนเดิม
    return section === "systems" ? "เฉพาะผู้ดูแลระบบเท่านั้น" : { user, deptId: null };
  }
  if (user.role === "MEMBER") {
    if (!user.departmentId) return "บัญชีนี้ยังไม่ได้กำหนดฝ่าย กรุณาติดต่อผู้ดูแลระบบ";
    return { user, deptId: user.departmentId };
  }
  return "ไม่ได้รับอนุญาต";
}

/** ใช้ใน Server Action ของกิจกรรม / เอกสาร / ระบบออนไลน์ */
export async function assertDeptScope(section: DeptSection): Promise<DeptScope> {
  const s = scopeOf(await getCurrentUser(), section);
  if (typeof s === "string") throw new Error(s);
  return s;
}

/** ใช้ในหน้า (Server Component) ของกิจกรรม / เอกสาร / ระบบออนไลน์ */
export async function requireDeptScopePage(section: DeptSection): Promise<DeptScope> {
  const user = await requireUserPage();
  const s = scopeOf(user, section);
  if (typeof s === "string") redirect("/admin");
  return s;
}

/** เงื่อนไข where สำหรับ Prisma — จำกัดเฉพาะฝ่ายของสมาชิก */
export function deptWhere(scope: DeptScope): { departmentId?: string } {
  return scope.deptId ? { departmentId: scope.deptId } : {};
}
