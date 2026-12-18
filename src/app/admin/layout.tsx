import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/auth";
import { requireUserPage, roleLabel } from "@/lib/authz";
import AdminNav from "@/components/admin/AdminNav";
import { getLayoutData } from "@/lib/site";

export const metadata: Metadata = {
  title: "ระบบจัดการเว็บไซต์ | สำนักปลัด อบจ.นครราชสีมา",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // อ่านผู้ใช้จาก DB — ถูกปิด/ลบ → เด้งไป /login, สิทธิ์ใช้ค่าล่าสุดเสมอ
  const user = await requireUserPage();
  const { logo } = await getLayoutData();

  const signOutForm = (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/login" });
      }}
    >
      <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-stone-300 hover:bg-white/10 hover:text-white">
        <span aria-hidden className="w-5 text-center">⎋</span> ออกจากระบบ
      </button>
    </form>
  );

  return (
    <div className="min-h-screen flex bg-page">
      <AdminNav
        role={user.role}
        roleText={roleLabel(user.role, user.departmentName)}
        userName={user.name || user.email}
        userLine={user.email}
        signOutSlot={signOutForm}
        logo={logo}
      />

      {/* เนื้อหา */}
      <div className="flex-1 min-w-0 flex flex-col pt-14 lg:pt-0">
        <header className="hidden lg:flex bg-white border-b border-line px-8 py-3 items-center justify-between">
          <span className="text-sm text-slate-500">
            สวัสดี <strong className="text-slate-700">{user.name || user.email}</strong>
          </span>
          <Link href="/" target="_blank" className="text-sm font-medium text-brand-deep hover:underline">
            ดูเว็บไซต์ ↗
          </Link>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
