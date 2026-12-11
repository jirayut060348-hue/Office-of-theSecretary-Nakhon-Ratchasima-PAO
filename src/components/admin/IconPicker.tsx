"use client";

import { useState } from "react";

/** ไอคอนที่ใช้บ่อยกับบริการของหน่วยงานราชการ */
const ICONS: { icon: string; label: string }[] = [
  { icon: "💻", label: "ระบบออนไลน์" },
  { icon: "📝", label: "แบบฟอร์ม / ยื่นคำร้อง" },
  { icon: "📄", label: "เอกสาร" },
  { icon: "📋", label: "รายการ / ตรวจสอบ" },
  { icon: "🗂", label: "แฟ้มข้อมูล" },
  { icon: "🧾", label: "ใบเสร็จ / ภาษี" },
  { icon: "💳", label: "ชำระเงิน" },
  { icon: "💰", label: "การเงิน / งบประมาณ" },
  { icon: "📊", label: "สถิติ / รายงาน" },
  { icon: "🔍", label: "ค้นหา / ติดตามสถานะ" },
  { icon: "📅", label: "นัดหมาย / ปฏิทิน" },
  { icon: "📢", label: "ประกาศ / ร้องเรียน" },
  { icon: "📞", label: "ติดต่อ" },
  { icon: "✉", label: "จดหมาย / อีเมล" },
  { icon: "🏛", label: "หน่วยงานราชการ" },
  { icon: "🏢", label: "อาคาร / สำนักงาน" },
  { icon: "🏠", label: "ที่อยู่อาศัย" },
  { icon: "🏗", label: "ก่อสร้าง / ขออนุญาต" },
  { icon: "🛣", label: "ถนน / คมนาคม" },
  { icon: "🚌", label: "การเดินทาง" },
  { icon: "🏥", label: "สาธารณสุข" },
  { icon: "🚑", label: "ฉุกเฉิน" },
  { icon: "🎓", label: "การศึกษา" },
  { icon: "📚", label: "ห้องสมุด / ความรู้" },
  { icon: "👥", label: "บุคลากร / ประชาชน" },
  { icon: "👴", label: "ผู้สูงอายุ / สวัสดิการ" },
  { icon: "⚖", label: "กฎหมาย" },
  { icon: "🛡", label: "ความปลอดภัย" },
  { icon: "🌳", label: "สิ่งแวดล้อม" },
  { icon: "💧", label: "น้ำประปา" },
  { icon: "⚡", label: "ไฟฟ้า" },
  { icon: "🗑", label: "ขยะ" },
  { icon: "📍", label: "แผนที่ / สถานที่" },
  { icon: "⚙", label: "ตั้งค่า / ระบบ" },
];

/**
 * แถบเลือกไอคอน — คลิกเลือกได้ทันที หรือพิมพ์/วาง emoji อื่นเองในช่อง "อื่น ๆ"
 * ส่งค่าในฟอร์มชื่อ `name` (ค่าเริ่มต้น "icon")
 */
export default function IconPicker({ name = "icon", defaultValue = "💻" }: { name?: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue || "💻");
  const inList = ICONS.some((i) => i.icon === value);

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-slate-300 bg-slate-50" role="radiogroup" aria-label="เลือกไอคอน">
        {ICONS.map((i) => {
          const active = i.icon === value;
          return (
            <button
              key={i.icon}
              type="button"
              role="radio"
              aria-checked={active}
              title={i.label}
              aria-label={i.label}
              onClick={() => setValue(i.icon)}
              className={`w-10 h-10 rounded-lg text-xl grid place-items-center transition ${
                active
                  ? "bg-white ring-2 ring-brand shadow-sm scale-110"
                  : "hover:bg-white hover:shadow-sm"
              }`}
            >
              {i.icon}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
        <span>ที่เลือก:</span>
        <span className="w-10 h-10 rounded-lg border border-slate-300 bg-white grid place-items-center text-xl">{value}</span>
        <span className="ml-3">อื่น ๆ (พิมพ์/วาง emoji เอง):</span>
        <input
          value={inList ? "" : value}
          onChange={(e) => setValue(e.target.value.trim() || "💻")}
          maxLength={4}
          placeholder="😀"
          aria-label="ไอคอนอื่น ๆ"
          className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 text-center text-xl focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>
    </div>
  );
}
