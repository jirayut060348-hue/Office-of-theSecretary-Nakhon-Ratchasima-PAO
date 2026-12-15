import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveActivity } from "@/app/admin/activities/actions";
import MultiImageUpload from "./MultiImageUpload";
import { toDateInput } from "@/lib/date";
import DepartmentSelect from "./DepartmentSelect";

type Activity = {
  id: string;
  title: string;
  titleEn: string | null;
  description: string;
  descriptionEn: string | null;
  location: string | null;
  eventDate: Date | null;
  isActive: boolean;
  imageUrl: string | null;
  images: { imageUrl: string }[];
  departmentId?: string | null;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";


export default function ActivityForm({ activity }: { activity?: Activity }) {
  // รวมรูปปก + แกลเลอรี เป็นค่าเริ่มต้นของตัวอัปโหลด (ไม่ซ้ำ)
  const defaultUrls = activity
    ? [
        ...(activity.imageUrl ? [activity.imageUrl] : []),
        ...activity.images.map((i) => i.imageUrl),
      ].filter((v, idx, arr) => arr.indexOf(v) === idx)
    : [];

  return (
    <ActionForm
      action={saveActivity}
      className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-2xl space-y-4"
    >
      {activity && <input type="hidden" name="id" value={activity.id} />}

      <div>
        <label className="block text-sm text-slate-600 mb-1">หัวข้อ (ไทย) *</label>
        <input name="title" required defaultValue={activity?.title} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">หัวข้อ (อังกฤษ)</label>
        <input name="titleEn" defaultValue={activity?.titleEn ?? ""} className={input} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="eventDate" className="block text-sm text-slate-600 mb-1">วันที่จัดกิจกรรม (วัน/เดือน/ปี) *</label>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            required
            defaultValue={toDateInput(activity ? activity.eventDate : new Date())}
            className={input}
          />
          <p className="text-xs text-slate-400 mt-1">ใช้แสดงบนกิจกรรม และเรียงลำดับ/ค้นหาในหน้ากิจกรรม</p>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">สถานที่ 📍</label>
          <input name="location" defaultValue={activity?.location ?? ""} placeholder="เช่น ลานย่าโม" className={input} />
        </div>
      </div>
      <DepartmentSelect defaultValue={activity?.departmentId} hint="กิจกรรมนี้จะแสดงในหน้าของฝ่ายที่เลือก" />
      <div>
        <label className="block text-sm text-slate-600 mb-1">เนื้อหา (ไทย) *</label>
        <textarea name="description" required rows={6} defaultValue={activity?.description} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">เนื้อหา (อังกฤษ)</label>
        <textarea name="descriptionEn" rows={4} defaultValue={activity?.descriptionEn ?? ""} className={input} />
      </div>

      <MultiImageUpload folder="activities" label="ภาพกิจกรรม" defaultUrls={defaultUrls} />

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={activity ? activity.isActive : true} />
        เผยแพร่ (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/activities" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">
          ยกเลิก
        </Link>
      </div>
    </ActionForm>
  );
}
