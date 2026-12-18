import { requireDeptScopePage } from "@/lib/authz";

/** เอกสารดาวน์โหลด — สมาชิกฝ่ายเห็น/จัดการได้เฉพาะของฝ่ายตัวเอง */
export default async function DeptScopedLayout({ children }: { children: React.ReactNode }) {
  await requireDeptScopePage("documents");
  return children;
}