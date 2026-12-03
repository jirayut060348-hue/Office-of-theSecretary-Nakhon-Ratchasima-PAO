import type { DefaultSession } from "next-auth";

// เพิ่ม field `role` เข้าไปใน session/user ให้ TypeScript รู้จัก
declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      role?: string;
    } & DefaultSession["user"];
  }
  interface User {
    role?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
  }
}
