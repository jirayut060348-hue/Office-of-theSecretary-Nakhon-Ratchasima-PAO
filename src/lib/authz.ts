import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

/**
 * ดึงผู้ใช้ปัจจุบัน "จากฐานข้อมูล" (ไม่เชื่อค่าใน JWT)
 * - JWT ใช้บอกแค่ว่าเป็นใคร (id) ส่วนสิทธิ์/สถานะต้องอ่านจาก DB ทุกครั้ง
 * - ถูกลบ / ถูกปิดการใช้งาน → ถือว่าไม่ได้ล็อกอิน (undefined)
 * - ถูกลด/เพิ่มสิทธิ์ → มีผลทันทีโดยไม่ต้องล็อกอินใหม่
 * ใช้ cache() เพื่อให้ query แค่ครั้งเดียวต่อ 1 request
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | undefined> => {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) return undefined;

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) return undefined;

  return { id: user.id, email: user.email, name: user.name, role: user.role };
});

export function isAdmin(user?: SessionUser): boolean {
  return user?.role === "ADMIN";
}

/** ใช้ในหน้า (Server Component): ต้องล็อกอิน (บัญชียังเปิดใช้งานอยู่) */
export async function requireUserPage(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** ใช้ในหน้า (Server Component): ไม่ใช่ ADMIN → เด้งกลับ /admin */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await requireUserPage();
  if (user.role !== "ADMIN") redirect("/admin");
  return user;
}

/** ใช้ใน Server Action / API: ต้องล็อกอิน */
export async function assertAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("ไม่ได้รับอนุญาต");
  return user;
}

/** ใช้ใน Server Action: ต้องเป็น ADMIN เท่านั้น */
export async function assertAdmin(): Promise<SessionUser> {
  const user = await assertAuth();
  if (user.role !== "ADMIN") throw new Error("เฉพาะผู้ดูแลระบบเท่านั้น");
  return user;
}
