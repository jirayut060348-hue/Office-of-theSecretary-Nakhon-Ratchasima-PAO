"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

const MAX_MB = 20; // ตรงกับ MAX_DOC_MB ใน /api/upload/file
const ACCEPT = ".pdf,.docx,.xlsx,application/pdf";
const EXT_TYPE: Record<string, string> = { pdf: "PDF", docx: "DOCX", xlsx: "XLSX" };

function sizeText(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * อัปโหลดไฟล์เอกสาร (PDF / DOCX / XLSX) — เลือกไฟล์หรือลากวาง
 * อัปโหลดเสร็จจะกรอก URL / ประเภทไฟล์ / ขนาดไฟล์ ในฟอร์มให้อัตโนมัติ
 * direct = true (ออนไลน์): ส่งไฟล์ตรงไป Vercel Blob ไม่ติดขีดจำกัด 4.5 MB
 */
export default function FileUpload({
  defaultUrl,
  direct,
  onUploaded,
}: {
  defaultUrl?: string;
  direct: boolean;
  onUploaded?: (info: { url: string; type: string; size: string }) => void;
}) {
  const [url, setUrl] = useState(defaultUrl || "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function addFile(file?: File) {
    if (!file) return;
    setError("");
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!EXT_TYPE[ext]) return setError(`"${file.name}" ไม่รองรับ — ใช้ได้เฉพาะ PDF, DOCX, XLSX`);
    if (file.size > MAX_MB * 1024 * 1024) return setError(`"${file.name}" ใหญ่เกิน ${MAX_MB} MB`);

    setBusy(file.name);
    try {
      let newUrl: string;
      if (direct) {
        // ชื่อไฟล์จริงอาจเป็นภาษาไทย → ใช้ชื่อกลาง ๆ + นามสกุล (Blob เติมรหัสสุ่มต่อท้ายให้ไม่ซ้ำ)
        const blob = await upload(`documents/document.${ext}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload/file",
        });
        newUrl = blob.url;
      } else {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload/file", { method: "POST", body: fd });
        const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        if (res.status === 401) throw new Error("หมดเวลาการเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่");
        if (!res.ok || !json.url) throw new Error(json.error || "อัปโหลดไม่สำเร็จ");
        newUrl = json.url;
      }
      setUrl(newUrl);
      onUploaded?.({ url: newUrl, type: EXT_TYPE[ext], size: sizeText(file.size) });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      setError(msg && !/fetch|network/i.test(msg) ? msg : "อัปโหลดไม่สำเร็จ — ตรวจการเชื่อมต่อแล้วลองใหม่");
    } finally {
      setBusy("");
    }
  }

  const pick = () => inputRef.current?.click();
  const fileName = url ? decodeURIComponent(url.split("/").pop() || "") : "";

  return (
    <div data-uploading={busy ? "true" : undefined}>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFile(e.dataTransfer.files[0]); }}
        className={`flex items-center gap-4 rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragOver ? "border-brand bg-cream" : "border-slate-300"
        }`}
      >
        <span aria-hidden className="w-12 h-14 shrink-0 rounded-md bg-red-50 border border-red-200 grid place-items-center text-xs font-bold text-red-600">
          {busy ? "…" : url ? (url.split(".").pop() || "").slice(0, 4).toUpperCase() : "PDF"}
        </span>
        <div className="flex-1 min-w-0 text-sm">
          {busy ? (
            <p className="text-brand-deep font-medium animate-pulse">กำลังอัปโหลด {busy} ...</p>
          ) : (
            <>
              <p className="text-slate-700">
                <button type="button" onClick={pick} className="text-brand-deep font-medium underline">
                  {url ? "เปลี่ยนไฟล์" : "คลิกเพื่อเลือกไฟล์"}
                </button>{" "}
                หรือลากไฟล์มาวางที่นี่
              </p>
              {url ? (
                <a href={url} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-slate-500 hover:text-brand-deep mt-1">
                  📎 {fileName} ↗
                </a>
              ) : (
                <p className="text-xs text-slate-400 mt-1">PDF, DOCX, XLSX · ไม่เกิน {MAX_MB} MB</p>
              )}
            </>
          )}
          {error && <p role="alert" className="text-xs text-red-600 mt-2">⚠ {error}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => { addFile(e.target.files?.[0]); e.target.value = ""; }}
      />
    </div>
  );
}
