"use client";

import { useId, useMemo, useRef, useState } from "react";

/**
 * ช่องเลือกแบบ dropdown ที่พิมพ์ค่าใหม่ได้ (แทน <datalist> ที่หน้าตาต่างกันในแต่ละเบราว์เซอร์)
 * - คลิก/โฟกัส → รายการเลื่อนลงใต้ช่อง, พิมพ์เพื่อกรอง
 * - พิมพ์ค่าที่ไม่มีในรายการ → มีตัวเลือก "+ เพิ่ม ..." (หรือกด Enter ใช้ค่านั้นได้เลย)
 * - ส่งค่าไปกับฟอร์มผ่าน name ตามปกติ
 */
export default function ComboBox({
  name,
  options,
  defaultValue = "",
  placeholder,
  required,
  addLabel = "เพิ่ม",
}: {
  name: string;
  options: string[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  addLabel?: string;
}) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [filtering, setFiltering] = useState(false); // กรองเฉพาะตอนพิมพ์ — เปิดเฉย ๆ เห็นทุกตัวเลือก
  const [active, setActive] = useState(-1);

  const text = value.trim();
  const shown = useMemo(() => {
    const all = Array.from(new Set(options.map((o) => o.trim()).filter(Boolean)));
    return filtering && text ? all.filter((o) => o.toLowerCase().includes(text.toLowerCase())) : all;
  }, [options, filtering, text]);
  const canAdd = !!text && !options.some((o) => o.trim() === text);
  const items = canAdd ? [...shown, `__add__`] : shown;

  function choose(v: string) {
    setValue(v);
    setOpen(false);
    setFiltering(false);
    setActive(-1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && open) {
      e.preventDefault(); // ไม่ส่งฟอร์มตอนกำลังเลือก
      const it = items[active];
      choose(it === undefined || it === "__add__" ? text : it);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        name={name}
        value={value}
        required={required}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        onChange={(e) => { setValue(e.target.value); setOpen(true); setFiltering(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="w-full pl-3 pr-10 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="แสดงตัวเลือก"
        onMouseDown={(e) => {
          e.preventDefault();
          setFiltering(false);
          setOpen((o) => !o);
          inputRef.current?.focus();
        }}
        className="absolute inset-y-0 right-0 w-10 grid place-items-center text-slate-400 hover:text-slate-600"
      >
        <span aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && items.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-1 max-h-64 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {items.map((it, i) => {
            const isAdd = it === "__add__";
            const selected = !isAdd && it === text;
            return (
              <li
                key={it}
                role="option"
                aria-selected={selected}
                // mousedown + preventDefault: เลือกได้ก่อนช่องเสียโฟกัส
                onMouseDown={(e) => { e.preventDefault(); choose(isAdd ? text : it); }}
                onMouseEnter={() => setActive(i)}
                className={`flex items-center gap-2 px-3 py-2 text-sm cursor-pointer ${
                  i === active ? "bg-slate-100" : ""
                } ${isAdd ? "border-t border-slate-100 text-brand-deep font-medium" : "text-slate-700"}`}
              >
                {isAdd ? (
                  <>
                    <span aria-hidden>＋</span> {addLabel} “{text}”
                  </>
                ) : (
                  <>
                    <span aria-hidden className={`w-4 text-brand-deep ${selected ? "" : "invisible"}`}>✓</span>
                    {it}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
