import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deptName } from "@/lib/departments";

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  departmentId: string | null;
  departmentName: string | null;
};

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

export async function requireUserPage(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdminPage(): Promise<SessionUser> {
  const user = await requireUserPage();
  if (user.role !== "ADMIN") redirect("/admin");
  return user;
}

export async function requireStaffPage(): Promise<SessionUser> {
  const user = await requireUserPage();
  if (user.role === "MEMBER") redirect("/admin");
  return user;
}

export async function assertAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("ไม่ได้รับอนุญาต");
  if (user.role === "MEMBER") throw new Error("บัญชีสมาชิกฝ่ายไม่มีสิทธิ์ในส่วนนี้");
  return user;
}

export async function assertAdmin(): Promise<SessionUser> {
  const user = await assertAuth();
  if (user.role !== "ADMIN") throw new Error("เฉพาะผู้ดูแลระบบเท่านั้น");
  return user;
}

export type DeptSection = "activities" | "documents" | "systems";

export type DeptScope = { user: SessionUser; deptId: string | null };

function scopeOf(user: SessionUser | undefined, section: DeptSection): DeptScope | string {
  if (!user) return "ไม่ได้รับอนุญาต";
  if (user.role === "ADMIN") return { user, deptId: null };
  if (user.role === "EDITOR") {
    return section === "systems" ? "เฉพาะผู้ดูแลระบบเท่านั้น" : { user, deptId: null };
  }
  if (user.role === "MEMBER") {
    if (!user.departmentId) return "บัญชีนี้ยังไม่ได้กำหนดฝ่าย กรุณาติดต่อผู้ดูแลระบบ";
    return { user, deptId: user.departmentId };
  }
  return "ไม่ได้รับอนุญาต";
}

export async function assertDeptScope(section: DeptSection): Promise<DeptScope> {
  const s = scopeOf(await getCurrentUser(), section);
  if (typeof s === "string") throw new Error(s);
  return s;
}

export async function requireDeptScopePage(section: DeptSection): Promise<DeptScope> {
  const user = await requireUserPage();
  const s = scopeOf(user, section);
  if (typeof s === "string") redirect("/admin");
  return s;
}

export function deptWhere(scope: DeptScope): { departmentId?: string } {
  return scope.deptId ? { departmentId: scope.deptId } : {};
}
