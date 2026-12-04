import Link from "next/link";
import ActionForm from "./ActionForm";
import ImageUpload from "./ImageUpload";
import { savePopup } from "@/app/admin/popups/actions";
import { toDateTimeInput } from "@/lib/date";
import { POPUP_FREQUENCY, POPUP_SHOW_ON } from "@/lib/popup";

type Popup = {
  id: string;
  title: string | null;
  titleEn: string | null;
  imageUrl: string;
  linkUrl: string | null;
  linkNewTab: boolean;
  isEnabled: boolean;
  startAt: Date | null;
  endAt: Date | null;
  showOn: string;
  frequency: string;
  sortOrder: number;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";
const label = "block text-sm text-slate-600 mb-1";
const choice =
  "flex items-start gap-2 px-3 py-2.5 rounded-lg border border-slate-300 cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-cream";

export default function PopupForm({ popup }: { popup?: Popup }) {
  return (
    <ActionForm action={savePopup} className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-2xl space-y-5">
      {popup && <input type="hidden" name="id" value={popup.id} />}

      <ImageUpload
        folder="popup"
        label="รูปป๊อปอัพ *"
        defaultUrl={popup?.imageUrl}
        allowUrl
        previewClass="w-40 h-40"
        hint="แนะนำรูปแนวตั้งหรือจัตุรัส กว้าง 800–1200px · ข้อความในรูปควรตัวใหญ่ อ่านได้บนมือถือ"
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="title" className={label}>หัวข้อ (ไทย)</label>
          <input id="title" name="title" maxLength={200} defaultValue={popup?.title ?? ""} placeholder="เช่น ประกาศรับสมัครงาน" className={input} />
        </div>
        <div>
          <label htmlFor="titleEn" className={label}>หัวข้อ (อังกฤษ)</label>
          <input id="titleEn" name="titleEn" lang="en" maxLength={200} defaultValue={popup?.titleEn ?? ""} className={input} />
        </div>
      </div>
      <p className="text-xs text-slate-400 -mt-3">ใช้เป็นชื่อเรียกในหลังบ้าน และคำอธิบายรูปสำหรับผู้พิการทางสายตา (ไม่แสดงบนรูป)</p>

      <div>
        <label htmlFor="linkUrl" className={label}>ลิงก์เมื่อคลิกรูป</label>
        <input id="linkUrl" name="linkUrl" defaultValue={popup?.linkUrl ?? ""} placeholder="https://... หรือ /news/..." className={input} />
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" name="linkNewTab" defaultChecked={popup ? popup.linkNewTab : true} className="accent-[var(--brand)]" />
          เปิดลิงก์ในแท็บใหม่
        </label>
      </div>

      <fieldset>
        <legend className={label}>ช่วงเวลาแสดง (เวลาประเทศไทย)</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="startAt" className="block text-xs text-slate-500 mb-1">เริ่มแสดง</label>
            <input id="startAt" name="startAt" type="datetime-local" defaultValue={toDateTimeInput(popup?.startAt)} className={input} />
          </div>
          <div>
            <label htmlFor="endAt" className="block text-xs text-slate-500 mb-1">หยุดแสดง</label>
            <input id="endAt" name="endAt" type="datetime-local" defaultValue={toDateTimeInput(popup?.endAt)} className={input} />
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-1">เว้นว่าง “เริ่มแสดง” = แสดงทันที · เว้นว่าง “หยุดแสดง” = แสดงไปเรื่อย ๆ จนกว่าจะปิด</p>
      </fieldset>

      <fieldset>
        <legend className={label}>แสดงที่หน้า</legend>
        <div className="grid sm:grid-cols-2 gap-2">
          {POPUP_SHOW_ON.map((o) => (
            <label key={o.value} className={choice}>
              <input type="radio" name="showOn" value={o.value} defaultChecked={(popup?.showOn ?? "home") === o.value} className="mt-0.5 accent-[var(--brand)]" />
              <span className="text-sm text-slate-700">{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>ความถี่การแสดงต่อผู้เข้าชม</legend>
        <div className="space-y-2">
          {POPUP_FREQUENCY.map((o) => (
            <label key={o.value} className={choice}>
              <input type="radio" name="frequency" value={o.value} defaultChecked={(popup?.frequency ?? "daily") === o.value} className="mt-1 accent-[var(--brand)]" />
              <span>
                <span className="block text-sm font-medium text-slate-700">{o.label}</span>
                <span className="block text-xs text-slate-400">{o.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="max-w-[12rem]">
        <label htmlFor="sortOrder" className={label}>ลำดับการแสดง</label>
        <input id="sortOrder" name="sortOrder" type="number" defaultValue={popup?.sortOrder ?? 0} className={input} />
        <p className="text-xs text-slate-400 mt-1">มีหลายป๊อปอัพ → แสดงต่อกันจากเลขน้อยไปมาก</p>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700 font-medium">
        <input type="checkbox" name="isEnabled" defaultChecked={popup ? popup.isEnabled : true} className="w-4 h-4 accent-[var(--brand)]" />
        เปิดใช้งาน
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/popups" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
