"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DICTS, displayYear, monthNames, type Lang } from "@/lib/i18n";

/**
 * ตัวกรองตาม วัน / เดือน / ปี (ปีแสดงเป็น พ.ศ.) + ช่องค้นหา — ใช้ร่วมกันหน้าข่าวและหน้ากิจกรรม
 * - เลือกแล้วค้นหาทันที (อัปเดต URL เช่น /news?y=2026&m=12&d=2)
 * - ต้องเลือกปีก่อนถึงเลือกเดือนได้ และเลือกเดือนก่อนถึงเลือกวันได้
 * - จำนวนวันในเดือนปรับตามเดือน/ปีที่เลือก (รวมปีอธิกสุรทิน)
 */
export default function DateFilter({
  basePath,
  years,
  initial,
  searchLabel = "ค้นหาหัวข้อ",
  ariaLabel = "ค้นหา",
  lang = "th",
}: {
  basePath: string; // เช่น "/news" หรือ "/activities"
  years: number[]; // ปี ค.ศ. ที่มีข้อมูล (เรียงใหม่ → เก่า)
  initial: { y?: number; m?: number; d?: number; q?: string };
  searchLabel?: string;
  ariaLabel?: string;
  lang?: Lang;
}) {
  const t = DICTS[lang];
  const router = useRouter();
  const [y, setY] = useState(initial.y ? String(initial.y) : "");
  const [m, setM] = useState(initial.m ? String(initial.m) : "");
  const [d, setD] = useState(initial.d ? String(initial.d) : "");
  const [q, setQ] = useState(initial.q ?? "");

  const daysInMonth = y && m ? new Date(Number(y), Number(m), 0).getDate() : 31;

  function go(next: { y?: string; m?: string; d?: string; q?: string }) {
    const v = { y, m, d, q, ...next };
    // ล้างค่าที่ขึ้นต่อกัน: ไม่มีปี → ไม่มีเดือน/วัน, ไม่มีเดือน → ไม่มีวัน
    if (!v.y) { v.m = ""; v.d = ""; }
    if (!v.m) v.d = "";
    if (v.y && v.m && v.d && Number(v.d) > new Date(Number(v.y), Number(v.m), 0).getDate()) v.d = "";
    setY(v.y ?? ""); setM(v.m ?? ""); setD(v.d ?? "");

    const params = new URLSearchParams();
    if (v.y) params.set("y", v.y);
    if (v.m) params.set("m", v.m);
    if (v.d) params.set("d", v.d);
    if (v.q?.trim()) params.set("q", v.q.trim());
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
  }

  const select =
    "w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand disabled:bg-slate-100 disabled:text-slate-400";
  const hasFilter = !!(y || q);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); go({ q }); }}
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm"
      role="search"
      aria-label={ariaLabel}
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-4">
          <label htmlFor="filter-q" className="block text-xs font-medium text-slate-500 mb-1">{searchLabel}</label>
          <input
            id="filter-q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.filterPlaceholder}
            className={select}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="filter-d" className="block text-xs font-medium text-slate-500 mb-1">{t.filterDay}</label>
          <select id="filter-d" value={d} disabled={!m} onChange={(e) => go({ d: e.target.value })} className={select}>
            <option value="">{t.filterAllDays}</option>
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="filter-m" className="block text-xs font-medium text-slate-500 mb-1">{t.filterMonth}</label>
          <select id="filter-m" value={m} disabled={!y} onChange={(e) => go({ m: e.target.value })} className={select}>
            <option value="">{t.filterAllMonths}</option>
            {monthNames(lang).map((name, i) => (
              <option key={name} value={i + 1}>{name}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="filter-y" className="block text-xs font-medium text-slate-500 mb-1">{t.filterYear}</label>
          <select id="filter-y" value={y} onChange={(e) => go({ y: e.target.value })} className={select}>
            <option value="">{t.filterAllYears}</option>
            {years.map((yr) => (
              <option key={yr} value={yr}>{displayYear(yr, lang)}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
        <p className="text-xs text-slate-400">{t.filterHint}</p>
        {hasFilter && (
          <button
            type="button"
            onClick={() => { setQ(""); go({ y: "", m: "", d: "", q: "" }); }}
            className="text-sm text-brand-deep hover:underline"
          >
            ✕ {t.filterClear}
          </button>
        )}
      </div>
    </form>
  );
}
