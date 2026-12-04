"use client";

import { useState } from "react";
import { CUSTOM_THEME, DEFAULT_THEME, THEME_PRESETS, deriveTheme, isHexColor, resolveTheme } from "@/lib/themes";

/**
 * เลือกธีมสีของเว็บ — การ์ดตัวอย่างสีของแต่ละธีม + ธีม "กำหนดเอง" (เลือกสีหลักเอง)
 * ส่งค่า theme + primaryColor เข้า Server Action ผ่าน input ในฟอร์ม
 */
export default function ThemePicker({ theme, primaryColor }: { theme?: string | null; primaryColor?: string | null }) {
  const initial = theme === CUSTOM_THEME || THEME_PRESETS.some((t) => t.id === theme) ? theme! : DEFAULT_THEME;
  const [selected, setSelected] = useState(initial);
  const [custom, setCustom] = useState(primaryColor && isHexColor(primaryColor) ? primaryColor : "#e06c12");

  const preview = resolveTheme(selected, custom);

  const card = (active: boolean) =>
    `relative flex flex-col gap-2 rounded-xl border-2 p-3 text-left transition-colors cursor-pointer ${
      active ? "border-slate-800 shadow-md" : "border-slate-200 hover:border-slate-400"
    }`;

  return (
    <div className="space-y-4">
      <input type="hidden" name="theme" value={selected} />
      <input type="hidden" name="primaryColor" value={custom} />

      <div role="radiogroup" aria-label="ธีมสี" className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {THEME_PRESETS.map((p) => {
          const v = deriveTheme(p.primary);
          const active = selected === p.id;
          return (
            <button key={p.id} type="button" role="radio" aria-checked={active} onClick={() => setSelected(p.id)} className={card(active)}>
              <span className="flex h-8 rounded-md overflow-hidden" aria-hidden>
                <span className="flex-[3]" style={{ background: v.brand }} />
                <span className="flex-[2]" style={{ background: v.brandDeep }} />
                <span className="flex-[2]" style={{ background: v.cream }} />
                <span className="flex-1" style={{ background: v.ink }} />
              </span>
              <span className="text-sm font-medium text-slate-700 leading-tight">{p.name}</span>
              {active && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] grid place-items-center">✓</span>}
            </button>
          );
        })}

        {/* ธีมกำหนดเอง */}
        <div role="radio" aria-checked={selected === CUSTOM_THEME} tabIndex={0} onClick={() => setSelected(CUSTOM_THEME)}
          onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setSelected(CUSTOM_THEME); } }}
          className={card(selected === CUSTOM_THEME)}>
          <span className="flex items-center gap-2">
            <input
              type="color"
              value={custom}
              onChange={(e) => { setCustom(e.target.value); setSelected(CUSTOM_THEME); }}
              aria-label="เลือกสีหลัก"
              className="w-10 h-8 rounded cursor-pointer border border-slate-200 bg-white p-0.5"
            />
            <input
              type="text"
              value={custom}
              maxLength={7}
              onChange={(e) => { const v = e.target.value.trim(); if (/^#?[0-9a-f]{0,6}$/i.test(v)) setCustom(v.startsWith("#") ? v : `#${v}`); setSelected(CUSTOM_THEME); }}
              aria-label="รหัสสี (HEX)"
              className="w-full min-w-0 px-2 py-1 rounded border border-slate-300 font-mono text-xs"
            />
          </span>
          <span className="text-sm font-medium text-slate-700 leading-tight">กำหนดสีเอง</span>
          {selected === CUSTOM_THEME && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] grid place-items-center">✓</span>}
        </div>
      </div>

      {/* ตัวอย่างหน้าตา */}
      <div className="rounded-xl overflow-hidden border border-slate-200" aria-label="ตัวอย่างธีม">
        <div className="px-4 py-3 text-white text-sm font-semibold" style={{ background: `linear-gradient(135deg, ${preview.brandDeep} 0%, ${preview.brand} 100%)` }}>
          ตัวอย่างแถบเมนู / ส่วนหัว
        </div>
        <div className="p-4 flex flex-wrap items-center gap-3" style={{ background: preview.bg }}>
          <span className="px-4 py-2 rounded-lg text-white text-sm font-semibold" style={{ background: preview.brand }}>ปุ่มหลัก</span>
          <span className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: preview.creamDeep, color: preview.brandDeep, border: `1px solid ${preview.border}` }}>ปุ่มรอง</span>
          <span className="text-sm font-medium" style={{ color: preview.brandDeep }}>ลิงก์ข้อความ →</span>
          <span className="ml-auto px-3 py-1.5 rounded text-xs text-stone-300" style={{ background: preview.ink }}>ท้ายเว็บ</span>
        </div>
      </div>
      {selected === CUSTOM_THEME && !isHexColor(custom) && (
        <p role="alert" className="text-xs text-red-600">⚠ รหัสสีต้องเป็นรูปแบบ #RRGGBB เช่น #1d4ed8</p>
      )}
    </div>
  );
}
