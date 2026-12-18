import { requireDeptScopePage } from "@/lib/authz";

/** ระบบออนไลน์ — สมาชิกฝ่ายเห็น/จัดการได้เฉพาะของฝ่ายตัวเอง */
export default async function DeptScopedLayout({ children }: { children: React.ReactNode }) {
  await requireDeptScopePage("systems");
  return children;
}