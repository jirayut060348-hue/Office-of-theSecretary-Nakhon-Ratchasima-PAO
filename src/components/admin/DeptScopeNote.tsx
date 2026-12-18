import type { DeptScope } from "@/lib/authz";

/** แถบบอกสมาชิกฝ่ายว่ากำลังเห็นเฉพาะรายการของฝ่ายตัวเอง (ADMIN/EDITOR ไม่แสดง) */
export default function DeptScopeNote({ scope }: { scope: DeptScope }) {
  if (!scope.deptId) return null;
  return (
    <p className="mb-4 rounded-lg border border-brand/30 bg-cream px-4 py-2.5 text-sm text-brand-deep">
      แสดงเฉพาะรายการของ <strong>{scope.user.departmentName ?? "ฝ่ายของคุณ"}</strong> · รายการที่เพิ่มใหม่จะผูกกับฝ่ายนี้อัตโนมัติ
    </p>
  );
}
