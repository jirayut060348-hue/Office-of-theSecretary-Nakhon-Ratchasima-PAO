"use client";

import { useRef, useState } from "react";
import { ACCEPT, MAX_MB, imagesFrom, uploadImage } from "./uploadImage";

/**
 * อัปโหลดรูปเดียว (รูปบุคลากร โลโก้ ไอคอน ฯลฯ)
 * - กดเลือกไฟล์ / ลากวาง / วางจากคลิปบอร์ด (Ctrl+V)
 * - มีปุ่ม "เปลี่ยนรูป" และ "ลบรูป"
 * - allowUrl: วาง URL รูปจากเว็บอื่น / path ในเว็บ (เช่น /logo.png) แทนการอัปโหลดได้
 */
export default function ImageUpload({
  defaultUrl,
  folder = "news",
  name = "imageUrl",
  label = "รูปภาพ",
  allowUrl = false,
  hint,
  previewClass = "w-32 h-32",
}: {
  defaultUrl?: string | null;
  folder?: string;
  name?: string;
  label?: string;
  allowUrl?: boolean;
  hint?: string;
  previewClass?: string; // ขนาดกล่องตัวอย่าง เช่น รูปส่วนหัวใช้แบบกว้าง
}) {
  const [url, setUrl] = useState(defaultUrl || "");
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function addFile(file?: File) {
    if (!file) return;
    setError("");
    const local = URL.createObjectURL(file);
    setPreview(local);
    try {
      setUrl(await uploadImage(file, folder));
    } catch (e) {
      setError(e instanceof Error ? e.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      URL.revokeObjectURL(local);
      setPreview("");
    }
  }

  const uploading = !!preview;
  const shown = preview || url;
  const pick = () => inputRef.current?.click();

  return (
    <div data-uploading={uploading ? "true" : undefined} onPaste={(e) => addFile(imagesFrom(e.clipboardData?.files)[0])}>
      <label className="block text-sm text-slate-600 mb-1">{label}</label>
      {/* ค่าที่ส่งเข้า Server Action */}
      <input type="hidden" name={name} value={url} />

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFile(imagesFrom(e.dataTransfer.files)[0]); }}
        className={`flex flex-col sm:flex-row items-center gap-4 rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragOver ? "border-brand bg-cream" : "border-slate-300"
        }`}
      >
        <button
          type="button"
          onClick={pick}
          className={`relative ${previewClass} shrink-0 rounded-lg overflow-hidden bg-slate-50 border border-slate-200 grid place-items-center hover:border-brand`}
          aria-label={shown ? "เปลี่ยนรูป" : "เลือกรูป"}
        >
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="ตัวอย่างรูป" className={`w-full h-full object-contain ${uploading ? "opacity-50" : ""}`} />
          ) : (
            <span className="text-4xl text-slate-300" aria-hidden>🖼️</span>
          )}
          {uploading && (
            <span className="absolute inset-0 grid place-items-center">
              <span className="bg-white/90 text-xs text-brand-deep font-medium px-2 py-1 rounded-full shadow animate-pulse">กำลังอัปโหลด...</span>
            </span>
          )}
        </button>

        <div className="flex-1 text-center sm:text-left">
          <p className="text-sm text-slate-700">
            <button type="button" onClick={pick} disabled={uploading} className="text-brand-deep font-medium underline disabled:opacity-50">
              {url ? "เปลี่ยนรูป" : "คลิกเพื่อเลือกรูป"}
            </button>{" "}
            หรือลากรูปมาวางที่นี่
          </p>
          <p className="text-xs text-slate-400 mt-1">JPG, PNG, WebP, GIF · ไม่เกิน {MAX_MB} MB · ระบบย่อรูปให้อัตโนมัติ</p>
          {url && !uploading && (
            <button type="button" onClick={() => setUrl("")} className="mt-2 text-xs text-red-600 hover:underline">
              ✕ ลบรูป
            </button>
          )}
          {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
          {error && <p role="alert" className="text-xs text-red-600 mt-2">⚠ {error}</p>}
        </div>
      </div>

      {allowUrl && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-slate-500 shrink-0">หรือวาง URL</span>
          <input
            type="text"
            inputMode="url"
            value={url}
            onChange={(e) => { setUrl(e.target.value.trim()); setError(""); }}
            disabled={uploading}
            placeholder="https://... หรือ /logo.png"
            aria-label={`URL ${label}`}
            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
      )}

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
