/**
 * สร้าง/รีเซ็ตบัญชีผู้ใช้ในฐานข้อมูลที่ DATABASE_URL ชี้อยู่ — ไม่แตะข้อมูลอื่น
 *
 *   npm run create-user -- <username> <password> [admin|editor]
 *
 * ถ้ามีชื่อผู้ใช้นี้อยู่แล้ว จะเปลี่ยนรหัสผ่านและสิทธิ์ให้ตามที่ระบุ
 */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

async function main() {
  const [usernameRaw, password, roleRaw = "admin"] = process.argv.slice(2);
  const username = (usernameRaw ?? "").trim().toLowerCase();
  if (!username || !password) {
    console.error("วิธีใช้: npm run create-user -- <username> <password> [admin|editor]");
    process.exit(1);
  }
  if (password.length < 6) {
    console.error("รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร");
    process.exit(1);
  }
  const role = roleRaw.toLowerCase() === "editor" ? Role.EDITOR : Role.ADMIN;

  const prisma = new PrismaClient();
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const existing = await prisma.user.findFirst({ where: { username } });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { passwordHash, role, isActive: true } });
      console.log(`✔ อัปเดตบัญชี ${username} (${role}) แล้ว`);
    } else {
      await prisma.user.create({
        data: {
          username,
          email: `${username}@sp.koratpao.local`,
          name: role === Role.ADMIN ? "ผู้ดูแลระบบ" : "เจ้าหน้าที่",
          passwordHash,
          role,
        },
      });
      console.log(`✔ สร้างบัญชี ${username} (${role}) แล้ว`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
