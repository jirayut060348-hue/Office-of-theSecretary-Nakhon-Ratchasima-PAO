import { requireStaffPage } from "@/lib/authz";

/** ผังโครงสร้างฝ่าย — ผู้ดูแลระบบและเจ้าหน้าที่เข้าได้ (สมาชิกฝ่ายไม่ได้) */
export default async function StructureLayout({ children }: { children: React.ReactNode }) {
  await requireStaffPage();
  return children;
}
