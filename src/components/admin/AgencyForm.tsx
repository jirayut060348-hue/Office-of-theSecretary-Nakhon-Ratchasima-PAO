import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveAgency } from "@/app/admin/agencies/actions";
import ImageUpload from "./ImageUpload";

type Agency = {
  id: string;
  name: string;
  nameEn: string | null;
  imageUrl: string | null;
  websiteUrl: string;
  sortOrder: number;
  isActive: boolean;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";

export default function AgencyForm({ agency }: { agency?: Agency }) {
  return (
    <ActionForm action={saveAgency} className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm p-6 max-w-2xl space-y-4">
      {agency && <input type="hidden" name="id" value={agency.id} />}

      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อหน่วยงาน (ไทย) *</label>
        <input name="name" required defaultValue={agency?.name} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อหน่วยงาน (อังกฤษ)</label>
        <input name="nameEn" defaultValue={agency?.nameEn ?? ""} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">เว็บไซต์ *</label>
        <input name="websiteUrl" required type="url" defaultValue={agency?.websiteUrl} placeholder="https://..." className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={agency?.sortOrder ?? 0} className={input} />
      </div>

      <ImageUpload folder="agencies" label="โลโก้หน่วยงาน" defaultUrl={agency?.imageUrl} />

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={agency ? agency.isActive : true} />
        เปิดใช้งาน (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/agencies" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
