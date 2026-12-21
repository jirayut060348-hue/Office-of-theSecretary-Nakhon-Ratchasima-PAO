import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveSystem } from "@/app/admin/systems/actions";
import ImageUpload from "./ImageUpload";
import DepartmentSelect from "./DepartmentSelect";
import { CARD_SIZES } from "@/components/SystemCard";

type System = {
  id: string;
  name: string;
  nameEn: string | null;
  iconUrl: string | null;
  cardSize?: string;
  systemUrl: string;
  sortOrder: number;
  isActive: boolean;
  departmentId?: string | null;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

export default function SystemForm({ system }: { system?: System }) {
  return (
    <ActionForm action={saveSystem} className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-2xl space-y-4">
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
      <DepartmentSelect defaultValue={system?.departmentId} hint="ระบบนี้จะแสดงในหน้าของฝ่ายที่เลือก (ยังแสดงบนหน้าแรกตามเดิม)" />
      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={system?.sortOrder ?? 0} className={input} />
      </div>

      <ImageUpload
        folder="systems"
        name="iconUrl"
        label="รูปภาพของระบบ (แสดงบนการ์ดแทนไอคอน)"
        defaultUrl={system?.iconUrl}
        allowUrl
        previewClass="w-48 h-32"
        hint="ทุกการ์ดในแถวสูงเท่ากัน รูปจะแสดงจากด้านบน และเลื่อนให้เห็นทั้งรูปเมื่อชี้เมาส์ · แนะนำรูปแนวนอน 4:3 เช่น 1200×900px · ไม่ใส่รูป = แสดงไอคอนแทน"
      />

      <fieldset>
        <legend className="block text-sm text-slate-600 mb-2">ขนาดการ์ดบนหน้าเว็บ</legend>
        <div className="grid grid-cols-3 gap-3">
          {CARD_SIZES.map((s) => (
            <label key={s.value} className="cursor-pointer">
              <input type="radio" name="cardSize" value={s.value} defaultChecked={(system?.cardSize ?? "sm") === s.value} className="peer sr-only" />
              <span className="block rounded-lg border-2 border-slate-200 p-3 text-center transition-colors peer-checked:border-brand peer-checked:bg-brand-soft peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                <span className="grid grid-cols-4 gap-1 mb-2" aria-hidden>
                  <span className={`h-5 rounded bg-brand ${s.value === "md" ? "col-span-2" : s.value === "lg" ? "col-span-4" : ""}`} />
                  {s.value !== "lg" &&
                    Array.from({ length: s.value === "md" ? 2 : 3 }).map((_, i) => <span key={i} className="h-5 rounded bg-slate-200" />)}
                </span>
                <span className="block text-sm font-medium text-slate-700">{s.label}</span>
                <span className="block text-xs text-slate-400">{s.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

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
