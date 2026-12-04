import { requireAdminPage } from "@/lib/authz";

/** ระบบออนไลน์ — เฉพาะผู้ดูแลระบบ (สมาชิกเข้าแล้วเด้งกลับ /admin) */
export default async function SystemsAdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return children;
}
