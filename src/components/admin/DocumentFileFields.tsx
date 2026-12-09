"use client";

import { useState } from "react";
import FileUpload from "./FileUpload";

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

/** ส่วนไฟล์ของฟอร์มเอกสาร: อัปโหลดแล้วกรอก URL / ประเภท / ขนาด ให้อัตโนมัติ (แก้เองต่อได้) */
export default function DocumentFileFields({
  fileUrl,
  fileType,
  fileSize,
  direct,
}: {
  fileUrl?: string;
  fileType?: string;
  fileSize?: string | null;
  direct: boolean;
}) {
  const [url, setUrl] = useState(fileUrl ?? "");
  const [type, setType] = useState(fileType ?? "PDF");
  const [size, setSize] = useState(fileSize ?? "");

  return (
    <>
      <div>
        <label className="block text-sm text-slate-600 mb-1">ไฟล์เอกสาร *</label>
        <FileUpload
          defaultUrl={fileUrl}
          direct={direct}
          onUploaded={(f) => { setUrl(f.url); setType(f.type); setSize(f.size); }}
        />
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-slate-500 shrink-0">หรือวางลิงก์</span>
          <input
            name="fileUrl"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value.trim())}
            placeholder="https://... หรือ /uploads/documents/..."
            aria-label="URL ไฟล์เอกสาร"
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">ประเภทไฟล์</label>
          <select name="fileType" value={type} onChange={(e) => setType(e.target.value)} className={input}>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="XLSX">XLSX</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">ขนาดไฟล์</label>
          <input name="fileSize" value={size} onChange={(e) => setSize(e.target.value)} placeholder="เช่น 2.4 MB (กรอกให้อัตโนมัติ)" className={input} />
        </div>
      </div>
    </>
  );
}
