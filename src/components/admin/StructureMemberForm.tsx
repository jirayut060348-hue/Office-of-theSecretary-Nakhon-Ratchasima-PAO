import Link from "next/link";
import ActionForm from "./ActionForm";
import ImageUpload from "./ImageUpload";
import { saveStructureMember } from "@/app/admin/personnel/[id]/structure/actions";

type Member = {
  id: string;
  name: string;
  nameEn: string | null;
  position: string | null;
  positionEn: string | null;
  photoUrl: string | null;
  section: string | null;
  sectionEn: string | null;
  level: number;
  sortOrder: number;
};

export const LEVELS = [
  { value: 1, label: "ชั้นที่ 1 — บนสุด (หัวหน้า)" },
  { value: 2, label: "ชั้นที่ 2" },
  { value: 3, label: "ชั้นที่ 3" },
  { value: 4, label: "ชั้นที่ 4" },
  { value: 5, label: "ชั้นที่ 5" },
];

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

/** ฟอร์มเพิ่ม/แก้ไขคนในผังโครงสร้างฝ่าย */
export default function StructureMemberForm({
  personnelId,
  member,
  sections = [],
}: {
  personnelId: string;
  member?: Member;
  sections?: string[]; // ชื่องานที่มีอยู่แล้วในผังนี้ — ให้เลือกซ้ำได้ ไม่ต้องพิมพ์ใหม่
}) {
  const back = `/admin/personnel/${personnelId}/structure`;
  return (
    <ActionForm action={saveStructureMember} className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-3xl space-y-4">
      <input type="hidden" name="personnelId" value={personnelId} />
      {member && <input type="hidden" name="id" value={member.id} />}

      <ImageUpload
        folder="personnel"
        name="photoUrl"
        label="รูปโปรไฟล์"
        defaultUrl={member?.photoUrl}
        allowUrl
        previewClass="w-28 h-36"
        hint="แนะนำรูปหน้าตรงแนวตั้ง (สัดส่วน 3:4) — ไม่ใส่รูปจะแสดงเป็นไอคอนคน"
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่อ-สกุล (ไทย) *</label>
          <input name="name" required defaultValue={member?.name} placeholder="หรือพิมพ์ ว่าง สำหรับตำแหน่งว่าง" className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่อ-สกุล (อังกฤษ)</label>
          <input name="nameEn" defaultValue={member?.nameEn ?? ""} className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ตำแหน่ง (ไทย)</label>
          <input name="position" defaultValue={member?.position ?? ""} placeholder="เช่น นักจัดการงานทั่วไปชำนาญการ" className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ตำแหน่ง (อังกฤษ)</label>
          <input name="positionEn" defaultValue={member?.positionEn ?? ""} className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่องาน (ไทย)</label>
          <input name="section" list="structure-sections" defaultValue={member?.section ?? ""} placeholder="เช่น งานธุรการ — เว้นว่างถ้าไม่สังกัดงานใด" className={input} />
          <datalist id="structure-sections">
            {sections.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <p className="text-xs text-slate-400 mt-1">คนที่ชื่องานเดียวกันจะอยู่คอลัมน์เดียวกันใต้หัวข้องาน</p>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่องาน (อังกฤษ)</label>
          <input name="sectionEn" defaultValue={member?.sectionEn ?? ""} placeholder="เช่น General Administration" className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชั้นในผัง</label>
          <select name="level" defaultValue={member?.level ?? 2} className={input}>
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ลำดับ (น้อย → ซ้าย/บน)</label>
          <input name="sortOrder" type="number" defaultValue={member?.sortOrder ?? 0} className={input} />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href={back} className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
