import { requireUserPage } from "@/lib/authz";

/** ผังโครงสร้างฝ่าย — ผู้ดูแลระบบและสมาชิกที่ล็อกอินเข้าได้ */
export default async function StructureLayout({ children }: { children: React.ReactNode }) {
  await requireUserPage();
  return children;
}
