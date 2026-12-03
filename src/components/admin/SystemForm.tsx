import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveSystem } from "@/app/admin/systems/actions";
import ImageUpload from "./ImageUpload";

type System = {
  id: string;
  name: string;
  nameEn: string | null;
  iconUrl: string | null;
  systemUrl: string;
  sortOrder: number;
  isActive: boolean;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";

export default function SystemForm({ system }: { system?: System }) {
  return (
    <ActionForm action={saveSystem} className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm p-6 max-w-2xl space-y-4">
      {system && <input type="hidden" name="id" value={system.id} />}

      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อระบบ (ไทย) *</label>
        <input name="name" required defaultValue={system?.name} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อระบบ (อังกฤษ)</label>
        <input name="nameEn" defaultValue={system?.nameEn ?? ""} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">URL ของระบบ *</label>
        <input name="systemUrl" required type="url" defaultValue={system?.systemUrl} placeholder="https://..." className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={system?.sortOrder ?? 0} className={input} />
      </div>

      <ImageUpload folder="systems" name="iconUrl" label="ไอคอน/โลโก้" defaultUrl={system?.iconUrl} />

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={system ? system.isActive : true} />
        เปิดใช้งาน (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/systems" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
