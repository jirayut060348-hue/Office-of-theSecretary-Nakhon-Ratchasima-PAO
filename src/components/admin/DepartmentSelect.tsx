import { getDepartmentOptions } from "@/lib/departments";
import { getCurrentUser } from "@/lib/authz";

export default async function DepartmentSelect({ defaultValue, hint }: { defaultValue?: string | null; hint?: string }) {
  const user = await getCurrentUser();

  if (user?.role === "MEMBER") {
    return (
      <div>
        <span className="block text-sm text-slate-600 mb-1">ฝ่ายที่เกี่ยวข้อง</span>
        <div className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-cream text-slate-700">
          🔒 {user.departmentName ?? "ยังไม่ได้กำหนดฝ่าย"}
        </div>
        <p className="text-xs text-slate-400 mt-1">บัญชีสมาชิกฝ่ายบันทึกได้เฉพาะฝ่ายของตัวเอง</p>
      </div>
    );
  }

  const options = await getDepartmentOptions();
  return (
    <div>
      <label htmlFor="departmentId" className="block text-sm text-slate-600 mb-1">ฝ่ายที่เกี่ยวข้อง</label>
      <select
        id="departmentId"
        name="departmentId"
        defaultValue={defaultValue ?? ""}
        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
      >
        <option value="">— ไม่ระบุฝ่าย —</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.name}</option>
        ))}
      </select>
      <p className="text-xs text-slate-400 mt-1">
        {hint ?? "แสดงในหน้าของฝ่ายนั้น (ปุ่มฝ่ายบนหน้าแรก)"} · รายชื่อฝ่ายมาจากหัวหน้าฝ่ายในทำเนียบบุคลากร
      </p>
    </div>
  );
}
