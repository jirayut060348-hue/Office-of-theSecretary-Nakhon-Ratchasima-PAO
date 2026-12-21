import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";
import { lockedMinutes, recordFailure, recordSuccess } from "@/lib/loginGuard";

class LockedError extends CredentialsSignin {
  code = "locked";
}

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "ชื่อผู้ใช้หรืออีเมล", type: "text" },
        password: { label: "รหัสผ่าน", type: "password" },
      },
      authorize: async (credentials, request) => {
        const c = credentials as Record<string, unknown> | undefined;
        const id = String(c?.username ?? c?.email ?? "").trim().toLowerCase();
        const password = String(c?.password ?? "");
        if (!id || !password) return null;

        const ip =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          request?.headers?.get("x-real-ip") ||
          "local";

        const user = await prisma.user.findFirst({
          where: id.includes("@") ? { email: id } : { username: id },
        });
        const key = user ? `user:${user.id}` : `id:${id}`;

        if (lockedMinutes(key, ip) > 0) throw new LockedError();

        const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

        if (!user || !ok || !user.isActive) {
          recordFailure(key, ip);
          if (lockedMinutes(key, ip) > 0) throw new LockedError();
          return null;
        }

        recordSuccess(key);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
});
