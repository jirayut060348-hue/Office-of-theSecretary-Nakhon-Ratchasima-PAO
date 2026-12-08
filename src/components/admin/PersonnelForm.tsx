import Link from "next/link";
import ActionForm from "./ActionForm";
import { savePersonnel } from "@/app/admin/personnel/actions";
import ImageUpload from "./ImageUpload";

type Personnel = {
  id: string;
  name: string;
  nameEn: string | null;
  position: string;
  positionEn: string | null;
  department: string;
  photoUrl: string | null;
  isLead: boolean;
  sortOrder: number;
  isActive: boolean;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

export default function PersonnelForm({
  personnel,
  canManageStructure = false,
}: {
  personnel?: Personnel;
  canManageStructure?: boolean; // ADMIN เท่านั้น
}) {
  return (
    <ActionForm action={savePersonnel} className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-3xl space-y-4">
      {personnel && <input type="hidden" name="id" value={personnel.id} />}

      {/* รูปบุคลากร — อยู่บนสุดให้เห็นชัด (ทั้งผู้ดูแลและสมาชิกเพิ่ม/เปลี่ยนรูปได้) */}
      <ImageUpload
        folder="personnel"
        name="photoUrl"
        label="รูปภาพบุคลากร"
        defaultUrl={personnel?.photoUrl}
        allowUrl
        previewClass="w-32 h-32 rounded-full"
        hint="แนะนำรูปหน้าตรง สัดส่วนจัตุรัส — หน้าเว็บจะแสดงเป็นวงกลม"
      />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่อ-สกุล (ไทย) *</label>
          <input name="name" required defaultValue={personnel?.name} className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่อ-สกุล (อังกฤษ)</label>
          <input name="nameEn" defaultValue={personnel?.nameEn ?? ""} className={input} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">ตำแหน่ง (ไทย) *</label>
          <input name="position" required defaultValue={personnel?.position} className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ตำแหน่ง (อังกฤษ)</label>
          <input name="positionEn" defaultValue={personnel?.positionEn ?? ""} className={input} />
        </div>
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ฝ่าย/สังกัด *</label>
        <input name="department" required defaultValue={personnel?.department} placeholder="เช่น ฝ่ายบริหารงานทั่วไป" className={input} />
      </div>

      {/* ผังโครงสร้างฝ่าย (หน้าโปรไฟล์) — จัดการในหน้าแยก เฉพาะผู้ดูแลระบบ */}
      {personnel && canManageStructure && (
        <Link
          href={`/admin/personnel/${personnel.id}/structure`}
          className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream-light p-4 hover:border-brand"
        >
          <span>
            <span className="block text-sm font-semibold text-slate-700">🗂 โครงสร้างฝ่าย (หน้าโปรไฟล์)</span>
            <span className="block text-xs text-slate-500">เพิ่ม / ลบ / แก้ไขรายชื่อและรูปโปรไฟล์ในผัง</span>
          </span>
          <span className="text-sm text-brand-deep font-medium shrink-0">จัดการ →</span>
        </Link>
      )}

      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={personnel?.sortOrder ?? 0} className={input} />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isLead" defaultChecked={personnel ? personnel.isLead : false} />
        เป็นหัวหน้าสำนักปลัด (แสดงบนสุด)
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={personnel ? personnel.isActive : true} />
        เปิดใช้งาน (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/personnel" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
        {personnel && (
          <a href={`/personnel/${personnel.id}`} target="_blank" rel="noopener noreferrer" className="ml-auto self-center text-sm text-slate-500 hover:underline">
            ดูหน้าโปรไฟล์ ↗
          </a>
        )}
      </div>
    </ActionForm>
  );
}
