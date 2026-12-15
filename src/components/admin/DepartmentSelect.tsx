import { getDepartmentOptions } from "@/lib/departments";

/** ช่องเลือก "ฝ่ายที่เกี่ยวข้อง" ในฟอร์มหลังบ้าน (กิจกรรม / เอกสาร / ระบบออนไลน์) */
export default async function DepartmentSelect({ defaultValue, hint }: { defaultValue?: string | null; hint?: string }) {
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
