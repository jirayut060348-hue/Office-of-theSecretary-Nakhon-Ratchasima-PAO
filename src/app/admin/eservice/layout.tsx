import { requireAdminPage } from "@/lib/authz";

/** E-Service — เฉพาะผู้ดูแลระบบ (สมาชิกเข้าแล้วเด้งกลับ /admin) */
export default async function EServiceAdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return children;
}
