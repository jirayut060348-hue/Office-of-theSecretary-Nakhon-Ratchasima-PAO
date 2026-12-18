import { requireDeptScopePage } from "@/lib/authz";

/** กิจกรรม — สมาชิกฝ่ายเห็น/จัดการได้เฉพาะของฝ่ายตัวเอง */
export default async function DeptScopedLayout({ children }: { children: React.ReactNode }) {
  await requireDeptScopePage("activities");
  return children;
}