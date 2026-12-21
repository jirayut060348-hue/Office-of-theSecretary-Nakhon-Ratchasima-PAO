import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveNews } from "@/app/admin/news/actions";
import MultiImageUpload from "./MultiImageUpload";
import { toDateInput } from "@/lib/date";
import DepartmentSelect from "./DepartmentSelect";

type News = {
  id: string;
  title: string;
  titleEn: string | null;
  content: string;
  contentEn: string | null;
  imageUrl: string | null;
  publishedAt: Date;
  isActive: boolean;
  images?: { imageUrl: string }[];
  departmentId?: string | null;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

export default function NewsForm({ news }: { news?: News }) {
  // รูปปกเดิม + แกลเลอรี (ข่าวเก่าที่มีแค่ imageUrl ก็ยังแสดงครบ)
  const defaultUrls = news
    ? [...(news.imageUrl ? [news.imageUrl] : []), ...(news.images ?? []).map((i) => i.imageUrl)].filter(
        (v, i, a) => a.indexOf(v) === i,
      )
    : [];

  return (
    <ActionForm action={saveNews} className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-2xl space-y-4">
      {news && <input type="hidden" name="id" value={news.id} />}

      <div>
        <label className="block text-sm text-slate-600 mb-1">หัวข้อ (ไทย) *</label>
        <input name="title" required defaultValue={news?.title} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">หัวข้อ (อังกฤษ)</label>
        <input name="titleEn" defaultValue={news?.titleEn ?? ""} className={input} />
      </div>
      <div>
        <label htmlFor="publishedAt" className="block text-sm text-slate-600 mb-1">วันที่ข่าว (วัน/เดือน/ปี) *</label>
        <input
          id="publishedAt"
          name="publishedAt"
          type="date"
          required
          defaultValue={toDateInput(news?.publishedAt ?? new Date())}
          className={`${input} max-w-xs`}
        />
        <p className="text-xs text-slate-400 mt-1">
          วันที่ที่จะแสดงบนข่าว และใช้เรียงลำดับ/ค้นหาในหน้าข่าวประชาสัมพันธ์ (ค่าเริ่มต้นคือวันนี้)
        </p>
      </div>
      <DepartmentSelect defaultValue={news?.departmentId} hint="ชื่อฝ่ายจะแสดงบนหน้าข่าว ว่าฝ่ายไหนเป็นผู้ลงข่าว" />
      <div>
        <label className="block text-sm text-slate-600 mb-1">เนื้อหา (ไทย) *</label>
        <textarea name="content" required rows={5} defaultValue={news?.content} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">เนื้อหา (อังกฤษ)</label>
        <textarea name="contentEn" rows={4} defaultValue={news?.contentEn ?? ""} className={input} />
      </div>

      <MultiImageUpload folder="news" label="รูปภาพประกอบข่าว" defaultUrls={defaultUrls} />

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={news ? news.isActive : true} />
        เผยแพร่ (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">
          บันทึก
        </button>
        <Link href="/admin/news" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">
          ยกเลิก
        </Link>
      </div>
    </ActionForm>
  );
}
