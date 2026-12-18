"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Item = { href: string; label: string; icon: string };

// เมนูของสมาชิกฝ่าย (MEMBER) — เฉพาะงานของฝ่ายตัวเอง
const MEMBER_NAV: Item[] = [
  { href: "/admin", label: "แดชบอร์ด", icon: "🏠" },
  { href: "/admin/activities", label: "กิจกรรมของฝ่าย", icon: "📷" },
  { href: "/admin/documents", label: "เอกสารของฝ่าย", icon: "📄" },
  { href: "/admin/systems", label: "ระบบที่ให้บริการ", icon: "⚙" },
];

// เมนูเนื้อหา — เจ้าหน้าที่ (EDITOR) และผู้ดูแล (ADMIN) เข้าได้
const NAV: Item[] = [
  { href: "/admin", label: "แดชบอร์ด", icon: "🏠" },
  { href: "/admin/news", label: "ข่าวประชาสัมพันธ์", icon: "📰" },
  { href: "/admin/activities", label: "กิจกรรม", icon: "📷" },
  { href: "/admin/personnel", label: "ทำเนียบบุคลากร", icon: "👥" },
  { href: "/admin/documents", label: "เอกสารดาวน์โหลด", icon: "📄" },
  { href: "/admin/agencies", label: "หน่วยงาน", icon: "🏛" },
  { href: "/admin/popups", label: "ป๊อปอัพประกาศ", icon: "🪧" },
];

// เมนูสำหรับผู้ดูแลระบบ (ADMIN) เท่านั้น
const ADMIN_NAV: Item[] = [
  { href: "/admin/eservice", label: "E-Service", icon: "💻" },
  { href: "/admin/systems", label: "ระบบออนไลน์", icon: "⚙" },
  { href: "/admin/users", label: "จัดการสมาชิก", icon: "🔑" },
  { href: "/admin/settings", label: "ตั้งค่าเว็บ", icon: "🛠" },
];

/**
 * แถบเมนูหลังบ้าน
 * - จอใหญ่: แถบด้านซ้ายคงที่
 * - จอเล็ก: ซ่อน → กดปุ่ม ☰ บนแถบด้านบนเพื่อเลื่อนออกมา
 * - ไฮไลต์เมนูของหน้าปัจจุบัน
 */
export default function AdminNav({
  role,
  roleText,
  userName,
  userLine,
  signOutSlot,
  logo = "/logo.png",
}: {
  role: string;
  roleText: string; // เช่น "ผู้ดูแลระบบ", "สมาชิกฝ่ายอำนวยการ"
  userName: string;
  userLine: string;
  signOutSlot: React.ReactNode; // ฟอร์มออกจากระบบ (server action) ส่งมาจาก layout
  logo?: string; // โลโก้จากตั้งค่าเว็บ
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isAdmin = role === "ADMIN";
  const isMember = role === "MEMBER";
  const mainNav = isMember ? MEMBER_NAV : NAV;
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));
  const current = [...mainNav, ...(isAdmin ? ADMIN_NAV : [])].find((n) => active(n.href));

  const link = (n: Item) => (
    <Link
      key={n.href}
      href={n.href}
      aria-current={active(n.href) ? "page" : undefined}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
        active(n.href)
          ? "bg-brand text-white font-semibold shadow"
          : "text-stone-300 hover:bg-white/10 hover:text-white"
      }`}
    >
      <span aria-hidden className="w-5 text-center">{n.icon}</span>
      {n.label}
    </Link>
  );

  const sidebar = (
    <div className="h-full flex flex-col bg-ink text-white">
      <Link href="/admin" className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" className="w-10 h-10 rounded-full bg-white object-contain shrink-0" />
        <span className="leading-tight">
          <span className="block font-bold">ระบบจัดการเว็บไซต์</span>
          <span className="block text-[11px] text-stone-400">สำนักปลัด อบจ.นครราชสีมา</span>
        </span>
      </Link>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="เมนูหลังบ้าน">
        <p className="px-3 pt-1 pb-1 text-[11px] uppercase tracking-wider text-stone-500">{isMember ? "งานของฝ่าย" : "เนื้อหา"}</p>
        {mainNav.map(link)}
        {isAdmin && (
          <>
            <p className="px-3 pt-4 pb-1 text-[11px] uppercase tracking-wider text-stone-500">ผู้ดูแลระบบ</p>
            {ADMIN_NAV.map(link)}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2">
          <span aria-hidden className="w-9 h-9 rounded-full bg-brand grid place-items-center font-bold shrink-0">
            {userName.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{userName}</div>
            <div className="text-[11px] text-stone-400 truncate">{userLine}</div>
          </div>
        </div>
        <span
          className={`mx-3 inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            isAdmin ? "bg-amber-400 text-amber-950" : isMember ? "bg-sky-300 text-sky-950" : "bg-white/15 text-white"
          }`}
        >
          {roleText}
        </span>
        <div className="mt-2">{signOutSlot}</div>
      </div>
    </div>
  );

  return (
    <>
      {/* จอใหญ่ */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebar}</aside>

      {/* จอเล็ก: แถบบน + ลิ้นชักเมนู */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-ink text-white flex items-center gap-3 px-3 shadow">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="เปิดเมนู"
          aria-expanded={open}
          className="w-10 h-10 grid place-items-center rounded-lg hover:bg-white/10 text-xl"
        >
          ☰
        </button>
        <span className="font-semibold truncate">{current?.label ?? "ระบบจัดการเว็บไซต์"}</span>
      </div>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="เมนูหลังบ้าน">
          <button type="button" aria-label="ปิดเมนู" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-2xl">
            {sidebar}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="ปิดเมนู"
              className="absolute top-3 right-3 w-9 h-9 grid place-items-center rounded-lg text-white hover:bg-white/10"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
