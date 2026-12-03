import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveEService } from "@/app/admin/eservice/actions";

type EService = {
  id: string;
  title: string;
  titleEn: string | null;
  description: string;
  descriptionEn: string | null;
  icon: string;
  serviceUrl: string;
  sortOrder: number;
  isActive: boolean;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";

export default function EServiceForm({ service }: { service?: EService }) {
  return (
    <ActionForm action={saveEService} className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm p-6 max-w-2xl space-y-4">
      {service && <input type="hidden" name="id" value={service.id} />}

      <div className="grid grid-cols-[90px_1fr] gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">ไอคอน</label>
          <input name="icon" defaultValue={service?.icon ?? "💻"} maxLength={4} className={`${input} text-center text-xl`} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ชื่อบริการ (ไทย) *</label>
          <input name="title" required defaultValue={service?.title} className={input} />
        </div>
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อบริการ (อังกฤษ)</label>
        <input name="titleEn" defaultValue={service?.titleEn ?? ""} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">คำอธิบาย (ไทย) *</label>
        <textarea name="description" required rows={3} defaultValue={service?.description} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">คำอธิบาย (อังกฤษ)</label>
        <textarea name="descriptionEn" rows={2} defaultValue={service?.descriptionEn ?? ""} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">URL ของบริการ *</label>
        <input name="serviceUrl" required defaultValue={service?.serviceUrl} placeholder="https://... หรือ /path" className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={service?.sortOrder ?? 0} className={input} />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={service ? service.isActive : true} />
        เปิดใช้งาน (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/eservice" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
