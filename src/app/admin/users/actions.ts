"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/authz";
import { runAction, type ActionResult } from "@/lib/action";
import { readDepartmentId } from "@/lib/departments";

const ROLES = ["ADMIN", "EDITOR", "MEMBER"] as const;

export async function saveUser(formData: FormData): Promise<ActionResult> {
  return runAction(() => saveUserImpl(formData));
}

export async function deleteUser(formData: FormData): Promise<ActionResult> {
  return runAction(() => deleteUserImpl(formData));
}

async function saveUserImpl(formData: FormData) {
  await assertAdmin();

  const id = String(formData.get("id") || "");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const name = String(formData.get("name") || "").trim() || null;
  const roleRaw = String(formData.get("role") || "EDITOR");
  const role = (ROLES as readonly string[]).includes(roleRaw) ? roleRaw : "EDITOR";
  const password = String(formData.get("password") || "");
  const isActive = formData.get("isActive") === "on";

  // สมาชิกฝ่ายต้องมีฝ่าย · บทบาทอื่นไม่ผูกฝ่าย (ล้างค่าทิ้ง)
  let departmentId: string | null = null;
  if (role === "MEMBER") {
    departmentId = await readDepartmentId(formData);
    if (!departmentId) throw new Error("กรุณาเลือกฝ่ายที่สมาชิกคนนี้ดูแล");
  }

  const username = String(formData.get("username") || "").trim().toLowerCase();

  if (!username) throw new Error("กรุณากรอกชื่อผู้ใช้");
  if (!/^[a-z0-9._-]{3,30}$/.test(username))
    throw new Error("ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษ ตัวเลข จุด ขีด หรือขีดล่าง ยาว 3–30 ตัวอักษร");
  if (!email) throw new Error("กรุณากรอกอีเมล");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("รูปแบบอีเมลไม่ถูกต้อง");

  // กันชื่อผู้ใช้/อีเมลซ้ำ (กับผู้ใช้คนอื่น)
  const dupUser = await prisma.user.findUnique({ where: { username } });
  if (dupUser && dupUser.id !== id) throw new Error("ชื่อผู้ใช้นี้ถูกใช้แล้ว");
  const dup = await prisma.user.findUnique({ where: { email } });
  if (dup && dup.id !== id) throw new Error("อีเมลนี้ถูกใช้แล้ว");

  if (id) {
    // แก้ไข — ถ้าลดสิทธิ์/ปิดการใช้งาน ADMIN คนสุดท้าย ต้องกัน
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) throw new Error("ไม่พบสมาชิก");
    const losingAdmin = target.role === "ADMIN" && (role !== "ADMIN" || !isActive);
    if (losingAdmin) {
      const otherActiveAdmins = await prisma.user.count({
        where: { role: "ADMIN", isActive: true, id: { not: id } },
      });
      if (otherActiveAdmins === 0)
        throw new Error("ต้องมีผู้ดูแลระบบ (ADMIN) ที่เปิดใช้งานอย่างน้อย 1 คน");
    }

    const data: {
      username: string;
      email: string;
      name: string | null;
      role: Role;
      isActive: boolean;
      departmentId: string | null;
      passwordHash?: string;
    } = { username, email, name, role: role as Role, isActive, departmentId };
    if (password) {
      if (password.length < 6) throw new Error("รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร");
      data.passwordHash = await bcrypt.hash(password, 10);
    }
    await prisma.user.update({ where: { id }, data });
  } else {
    // สร้างใหม่ — ต้องมีรหัสผ่าน
    if (!password || password.length < 6)
      throw new Error("กรุณากำหนดรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)");
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { username, email, name, role: role as Role, isActive, passwordHash, departmentId },
    });
  }

  revalidatePath("/admin/users");
  redirect("/admin/users");
}

async function deleteUserImpl(formData: FormData) {
  const me = await assertAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;

  // ลบตัวเองไม่ได้
  if (id === me.id) throw new Error("ลบบัญชีของตัวเองไม่ได้");

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return;

  // ลบ ADMIN ที่เปิดใช้งานคนสุดท้ายไม่ได้
  // (นับเฉพาะ ADMIN ที่ isActive — ADMIN ที่ถูกปิดอยู่ล็อกอินไม่ได้ จึงไม่นับ)
  if (target.role === "ADMIN" && target.isActive) {
    const otherActiveAdmins = await prisma.user.count({
      where: { role: "ADMIN", isActive: true, id: { not: id } },
    });
    if (otherActiveAdmins === 0)
      throw new Error("ต้องมีผู้ดูแลระบบ (ADMIN) ที่เปิดใช้งานอย่างน้อย 1 คน — ลบคนนี้ไม่ได้");
  }

  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/users");
}
