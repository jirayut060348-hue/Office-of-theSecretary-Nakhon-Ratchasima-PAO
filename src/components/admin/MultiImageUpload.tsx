"use client";

import { useRef, useState } from "react";
import { ACCEPT, MAX_MB, imagesFrom, uploadImage } from "./uploadImage";

type Pending = { key: string; name: string; preview: string };

/**
 * อัปโหลดรูปหลายรูป (แกลเลอรี)
 * - กดเลือกไฟล์ / ลากวางรูป / วาง (Ctrl+V) รูปจากคลิปบอร์ด
 * - เห็นภาพตัวอย่างระหว่างอัปโหลด
 * - เรียงลำดับด้วยปุ่ม ◀ ▶ และกด "ตั้งเป็นปก" ได้ (รูปแรก = รูปปก)
 * - ส่งเข้า Server Action เป็น JSON array ผ่าน <input type="hidden" name={name}>
 */
export default function MultiImageUpload({
  defaultUrls = [],
  folder = "activities",
  name = "gallery",
  label = "รูปภาพ",
  max = 30,
}: {
  defaultUrls?: string[];
  folder?: string;
  name?: string;
  label?: string;
  max?: number;
}) {
  const [urls, setUrls] = useState<string[]>(defaultUrls);
  const [pending, setPending] = useState<Pending[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const room = max - urls.length - pending.length;

  async function addFiles(files: File[]) {
    if (!files.length) return;
    const errs: string[] = [];
    if (files.length > room) {
      errs.push(`เพิ่มได้อีกไม่เกิน ${Math.max(room, 0)} รูป (สูงสุด ${max} รูป)`);
      files = files.slice(0, Math.max(room, 0));
    }
    const items = files.map((f, i) => ({ file: f, p: { key: `${Date.now()}-${i}-${f.name}`, name: f.name, preview: URL.createObjectURL(f) } }));
    setPending((prev) => [...prev, ...items.map((x) => x.p)]);
    setErrors(errs);

    // อัปโหลดพร้อมกันทีละ 3 ไฟล์ แต่เก็บลำดับตามที่เลือก
    const results: (string | null)[] = new Array(items.length).fill(null);
    let next = 0;
    async function worker() {
      while (next < items.length) {
        const idx = next++;
        const { file, p } = items[idx];
        try {
          results[idx] = await uploadImage(file, folder);
        } catch (e) {
          errs.push(e instanceof Error ? e.message : `อัปโหลด "${file.name}" ไม่สำเร็จ`);
        } finally {
          URL.revokeObjectURL(p.preview);
          setPending((prev) => prev.filter((x) => x.key !== p.key));
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    setUrls((prev) => [...prev, ...results.filter((u): u is string => !!u)]);
    setErrors([...errs]);
  }

  const move = (from: number, to: number) =>
    setUrls((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const a = [...prev];
      const [x] = a.splice(from, 1);
      a.splice(to, 0, x);
      return a;
    });

  const remove = (i: number) => setUrls((prev) => prev.filter((_, idx) => idx !== i));

  return (
    <div data-uploading={pending.length > 0 ? "true" : undefined} onPaste={(e) => addFiles(imagesFrom(e.clipboardData?.files))}>
      <div className="flex items-baseline justify-between mb-1">
        <label className="block text-sm text-slate-600">{label}</label>
        <span className="text-xs text-slate-400">{urls.length} / {max} รูป</span>
      </div>

      {/* ค่าที่ส่งเข้า Server Action */}
      <input type="hidden" name={name} value={JSON.stringify(urls)} />

      {/* พื้นที่ลากวาง / กดเลือกไฟล์ */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), inputRef.current?.click())}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(imagesFrom(e.dataTransfer.files)); }}
        aria-label="เพิ่มรูปภาพ: คลิกเพื่อเลือกไฟล์ หรือลากรูปมาวาง"
        className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
          dragOver ? "border-[#e06c12] bg-[#fdf6ec]" : "border-slate-300 hover:border-[#e06c12] hover:bg-[#fdf6ec]"
        } ${room <= 0 ? "opacity-50 pointer-events-none" : ""}`}
      >
        <span className="text-3xl" aria-hidden>🖼️</span>
        <span className="text-sm font-medium text-slate-700">
          <span className="text-[#b4560c] underline">คลิกเพื่อเลือกรูป</span> หรือลากรูปมาวางที่นี่
        </span>
        <span className="text-xs text-slate-400">
          เลือกได้หลายรูปพร้อมกัน · JPG, PNG, WebP, GIF · ไม่เกิน {MAX_MB} MB/รูป · วางจากคลิปบอร์ด (Ctrl+V) ได้
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => { addFiles(imagesFrom(e.target.files)); e.target.value = ""; }}
      />

      {errors.length > 0 && (
        <ul role="alert" className="mt-2 text-xs text-red-600 space-y-0.5">
          {errors.map((m, i) => <li key={i}>⚠ {m}</li>)}
        </ul>
      )}

      {(urls.length > 0 || pending.length > 0) && (
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
          {urls.map((url, i) => (
            <li key={url + i} className="relative rounded-lg border border-slate-200 bg-white overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`รูปที่ ${i + 1}`} className="w-full aspect-square object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-[#e06c12] text-white text-[11px] font-semibold px-2 py-0.5 rounded-full shadow">
                  ★ รูปปก
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute top-1.5 right-1.5 w-7 h-7 grid place-items-center rounded-full bg-white/90 text-red-600 shadow hover:bg-red-600 hover:text-white"
                aria-label={`ลบรูปที่ ${i + 1}`}
                title="ลบรูป"
              >
                ✕
              </button>
              <div className="flex items-center justify-between gap-1 px-1.5 py-1 bg-slate-50 border-t border-slate-200 text-xs">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="px-2 py-0.5 rounded hover:bg-white disabled:opacity-30" aria-label="เลื่อนไปก่อนหน้า" title="เลื่อนซ้าย">◀</button>
                {i === 0 ? (
                  <span className="text-slate-400">ลำดับ 1</span>
                ) : (
                  <button type="button" onClick={() => move(i, 0)} className="text-[#b4560c] hover:underline" title="ใช้รูปนี้เป็นรูปปก">ตั้งเป็นปก</button>
                )}
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === urls.length - 1} className="px-2 py-0.5 rounded hover:bg-white disabled:opacity-30" aria-label="เลื่อนไปถัดไป" title="เลื่อนขวา">▶</button>
              </div>
            </li>
          ))}
          {pending.map((p) => (
            <li key={p.key} className="relative rounded-lg border border-slate-200 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="" className="w-full aspect-square object-cover opacity-50" />
              <div className="absolute inset-0 grid place-items-center">
                <span className="bg-white/90 text-xs text-[#b4560c] font-medium px-2 py-1 rounded-full shadow animate-pulse">กำลังอัปโหลด...</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-400 mt-2">รูปแรกจะใช้เป็นรูปปก (แสดงบนการ์ดหน้าเว็บ) · ระบบย่อรูปให้อัตโนมัติ</p>
    </div>
  );
}
