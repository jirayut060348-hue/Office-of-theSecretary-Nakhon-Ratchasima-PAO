import type { NextAuthConfig } from "next-auth";

/**
 * Config ส่วนที่ปลอดภัยต่อ Edge runtime (ไม่มี Prisma/bcrypt)
 * ใช้ร่วมกันทั้ง middleware และ auth หลัก
 */
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [], // provider จริงอยู่ใน auth.ts (ต้องใช้ Prisma)
  callbacks: {
    // ตรวจสิทธิ์เข้าถึง — ใช้ใน middleware
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;
      const isOnAdmin = pathname.startsWith("/admin");
      if (!isOnAdmin) return true;
      // ยังไม่ล็อกอิน → เด้งไป /login
      // หมายเหตุ: สิทธิ์ (role) และสถานะบัญชี "ไม่ตรวจที่นี่" เพราะค่าใน JWT อาจเก่า
      // ตรวจจริงจาก DB ใน admin/layout.tsx, requireAdminPage() และ assertAdmin() แทน
      return isLoggedIn;
    },
    jwt({ token, user }) {
      if (user) token.role = (user as { role?: string }).role;
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string; id?: string }).role = token.role as string;
        (session.user as { role?: string; id?: string }).id = token.sub;
      }
      return session;
    },
  },
};
