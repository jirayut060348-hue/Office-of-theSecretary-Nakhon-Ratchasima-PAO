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
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";

export default function PersonnelForm({ personnel }: { personnel?: Personnel }) {
  return (
    <ActionForm action={savePersonnel} className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm p-6 max-w-2xl space-y-4">
      {personnel && <input type="hidden" name="id" value={personnel.id} />}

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
      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={personnel?.sortOrder ?? 0} className={input} />
      </div>

      <ImageUpload folder="personnel" name="photoUrl" label="รูปภาพบุคลากร" defaultUrl={personnel?.photoUrl} />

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
      </div>
    </ActionForm>
  );
}
