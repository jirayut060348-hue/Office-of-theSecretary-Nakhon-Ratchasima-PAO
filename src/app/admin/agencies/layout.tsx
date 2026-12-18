import { requireStaffPage } from "@/lib/authz";

/** หน่วยงาน — ผู้ดูแลระบบและเจ้าหน้าที่เท่านั้น (สมาชิกฝ่ายเข้าแล้วเด้งกลับ /admin) */
export default async function StaffOnlyLayout({ children }: { children: React.ReactNode }) {
  await requireStaffPage();
  return children;
}