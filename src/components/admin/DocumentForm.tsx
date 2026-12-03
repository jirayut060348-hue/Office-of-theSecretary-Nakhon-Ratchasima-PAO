import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveDocument } from "@/app/admin/documents/actions";
import ImageUpload from "./ImageUpload";

type Document = {
  id: string;
  title: string;
  titleEn: string | null;
  category: string;
  fileUrl: string;
  fileType: string;
  fileSize: string | null;
  publishedAt: Date;
  sortOrder: number;
  isActive: boolean;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";

const CATEGORIES = ["แผนงาน", "รายงาน", "แบบฟอร์ม", "จัดซื้อจัดจ้าง", "คู่มือ", "ข้อบัญญัติ"];

function toDateInput(d: Date | null) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function DocumentForm({ document }: { document?: Document }) {
  return (
    <ActionForm action={saveDocument} className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm p-6 max-w-2xl space-y-4">
      {document && <input type="hidden" name="id" value={document.id} />}

      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อเอกสาร (ไทย) *</label>
        <input name="title" required defaultValue={document?.title} className={input} />
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ชื่อเอกสาร (อังกฤษ)</label>
        <input name="titleEn" defaultValue={document?.titleEn ?? ""} className={input} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">หมวดหมู่ *</label>
          <input name="category" required list="doc-categories" defaultValue={document?.category} placeholder="เลือกหรือพิมพ์หมวด" className={input} />
          <datalist id="doc-categories">
            {CATEGORIES.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ประเภทไฟล์</label>
          <select name="fileType" defaultValue={document?.fileType ?? "PDF"} className={input}>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="XLSX">XLSX</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">ขนาดไฟล์ (ข้อความ)</label>
          <input name="fileSize" defaultValue={document?.fileSize ?? ""} placeholder="เช่น 2.4 MB" className={input} />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">วันที่เผยแพร่</label>
          <input name="publishedAt" type="date" defaultValue={toDateInput(document?.publishedAt ?? null)} className={input} />
        </div>
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">URL ไฟล์เอกสาร *</label>
        <input name="fileUrl" required defaultValue={document?.fileUrl} placeholder="/uploads/documents/... หรือ https://..." className={input} />
        <p className="text-xs text-slate-400 mt-1">อัปโหลดไฟล์แล้ววาง URL ที่ได้ หรือกรอกลิงก์ไฟล์โดยตรง</p>
      </div>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ลำดับการแสดง</label>
        <input name="sortOrder" type="number" defaultValue={document?.sortOrder ?? 0} className={input} />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={document ? document.isActive : true} />
        เผยแพร่ (แสดงบนหน้าเว็บ)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/documents" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
