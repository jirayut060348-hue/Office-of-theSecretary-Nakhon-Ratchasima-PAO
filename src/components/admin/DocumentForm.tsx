import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveDocument } from "@/app/admin/documents/actions";
import DocumentFileFields from "./DocumentFileFields";
import DepartmentSelect from "./DepartmentSelect";
import ComboBox from "./ComboBox";
import { prisma } from "@/lib/prisma";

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
  departmentId?: string | null;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

const CATEGORIES = ["แผนงาน", "รายงาน", "แบบฟอร์ม", "จัดซื้อจัดจ้าง", "คู่มือ", "ข้อบัญญัติ"];

function toDateInput(d: Date | null) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

/** หมวดตั้งต้น + หมวดที่เคยใช้แล้วในระบบ (หมวดที่พิมพ์เพิ่มเองจะโผล่ในรายการครั้งถัดไป) */
async function getCategories(): Promise<string[]> {
  try {
    const rows = await prisma.document.findMany({ distinct: ["category"], select: { category: true }, orderBy: { category: "asc" } });
    const used = rows.map((r) => r.category.trim()).filter((c) => c && !CATEGORIES.includes(c));
    return [...CATEGORIES, ...used];
  } catch {
    return CATEGORIES;
  }
}

export default async function DocumentForm({ document }: { document?: Document }) {
  const categories = await getCategories();
  return (
    <ActionForm action={saveDocument} className="bg-white rounded-xl border border-line shadow-sm p-6 max-w-2xl space-y-4">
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
          <ComboBox
            name="category"
            required
            options={categories}
            defaultValue={document?.category ?? ""}
            placeholder="เลือกจากรายการ หรือพิมพ์หมวดใหม่"
            addLabel="เพิ่มหมวดใหม่"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">วันที่เผยแพร่</label>
          <input name="publishedAt" type="date" defaultValue={toDateInput(document?.publishedAt ?? null)} className={input} />
        </div>
      </div>

      <DepartmentSelect defaultValue={document?.departmentId} hint="เอกสารนี้จะแสดงในหน้าของฝ่ายที่เลือก (ยังอยู่ในหน้าเอกสารดาวน์โหลดตามเดิม)" />

      {/* ออนไลน์ (มี Blob) → อัปโหลดตรงไป Blob ไม่ติดขีดจำกัด 4.5 MB · ในเครื่อง → เก็บใน public/uploads */}
      <DocumentFileFields
        fileUrl={document?.fileUrl}
        fileType={document?.fileType}
        fileSize={document?.fileSize}
        direct={!!process.env.BLOB_READ_WRITE_TOKEN}
      />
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
