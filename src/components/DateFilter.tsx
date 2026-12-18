"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DICTS, type Lang } from "@/lib/i18n";

/**
 * ช่องค้นหา — ใช้ร่วมกันหน้าข่าวและหน้ากิจกรรม
 * - พิมพ์แล้วกด Enter / ปุ่มค้นหา → อัปเดต URL เช่น /news?q=คำค้น
 */
export default function DateFilter({
  basePath,
  initial,
  searchLabel = "ค้นหาหัวข้อ",
  ariaLabel = "ค้นหา",
  lang = "th",
}: {
  basePath: string; // เช่น "/news" หรือ "/activities"
  initial: { q?: string };
  searchLabel?: string;
  ariaLabel?: string;
  lang?: Lang;
}) {
  const t = DICTS[lang];
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");

  function go(text: string) {
    const v = text.trim();
    router.push(v ? `${basePath}?q=${encodeURIComponent(v)}` : basePath, { scroll: false });
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); go(q); }}
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm"
      role="search"
      aria-label={ariaLabel}
    >
      <label htmlFor="filter-q" className="block text-xs font-medium text-slate-500 mb-1">{searchLabel}</label>
      <div className="flex gap-2">
        <input
          id="filter-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.filterPlaceholder}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand"
        />
        <button type="submit" className="shrink-0 px-5 py-2 rounded-lg sp-gradient text-white text-sm font-semibold hover:opacity-90">
          🔍 {ariaLabel}
        </button>
        {initial.q && (
          <button
            type="button"
            onClick={() => { setQ(""); go(""); }}
            className="shrink-0 px-3 py-2 text-sm text-brand-deep hover:underline"
          >
            ✕ {t.filterClear}
          </button>
        )}
      </div>
    </form>
  );
}
