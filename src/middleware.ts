import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// ใช้ config ที่ปลอดภัยต่อ Edge (ไม่มี Prisma) — ตรวจ JWT ได้โดยไม่แตะ DB
export default NextAuth(authConfig).auth;

export const config = {
  // ป้องกันเฉพาะเส้นทางหลังบ้าน
  matcher: ["/admin/:path*"],
};
