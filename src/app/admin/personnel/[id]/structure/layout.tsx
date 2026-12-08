import { requireAdminPage } from "@/lib/authz";

/** ผังโครงสร้างฝ่าย — เฉพาะผู้ดูแลระบบ (สมาชิกเข้าแล้วเด้งกลับ /admin) */
export default async function StructureLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return children;
}
