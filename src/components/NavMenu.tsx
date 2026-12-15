"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { safeHref } from "@/lib/url";

type MenuItem = { id: string; label: string; url: string };
type SubItem = { href: string; label: string };

/**
 * เมนูหลัก: จอใหญ่แสดงเป็นแถว / จอเล็กเป็นปุ่ม ☰ เปิด-ปิด + ไฮไลต์หน้าปัจจุบัน
 * เมนูที่มีเมนูย่อย (submenus[url]) เป็น dropdown แบบ "กดเปิด-กดปิด" — เปิดค้างไว้จนกว่าจะกดอีกครั้ง,
 * กดนอกเมนู, กด Esc หรือเลือกรายการ
 */
type Labels = { mainMenu: string; openMenu: string; closeMenu: string };

export default function NavMenu({
  menus,
  submenus = {},
  labels,
}: {
  menus: MenuItem[];
  submenus?: Record<string, SubItem[]>;
  labels: Labels;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // แผงเมนูมือถือ
  const [dropdown, setDropdown] = useState<string | null>(null); // id ของเมนูที่ dropdown เปิดอยู่ (จอใหญ่)
  const [expanded, setExpanded] = useState<string | null>(null); // เมนูย่อยที่กางอยู่ (มือถือ)
  const navRef = useRef<HTMLElement>(null);

  // เปลี่ยนหน้าแล้วปิดเมนูทั้งหมด
  useEffect(() => {
    setOpen(false);
    setDropdown(null);
  }, [pathname]);

  // dropdown เปิดอยู่: กดนอกเมนู หรือกด Esc → ปิด
  useEffect(() => {
    if (!dropdown) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setDropdown(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdown(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdown]);

  const isActive = (url: string) => {
    if (url.includes("#")) return false;
    if (url === "/") return pathname === "/";
    return pathname === url || pathname.startsWith(url + "/");
  };

  const items = menus
    .map((m) => ({ ...m, href: safeHref(m.url, { allowHash: true }), subs: submenus[m.url] ?? [] }))
    .filter((m): m is MenuItem & { href: string; subs: SubItem[] } => !!m.href);

  const topClass = (active: boolean) =>
    `whitespace-nowrap px-3 py-2 rounded-lg transition-colors ${active ? "bg-white/20 font-semibold" : "hover:bg-white/15"}`;

  return (
    <>
      {/* จอใหญ่ */}
      <nav ref={navRef} className="hidden lg:flex items-center gap-0.5 text-[15px]" aria-label={labels.mainMenu}>
        {items.map((m) =>
          m.subs.length === 0 ? (
            <Link key={m.id} href={m.href} aria-current={isActive(m.url) ? "page" : undefined} className={topClass(isActive(m.url))}>
              {m.label}
            </Link>
          ) : (
            <div key={m.id} className="relative">
              <button
                type="button"
                onClick={() => setDropdown((d) => (d === m.id ? null : m.id))}
                aria-expanded={dropdown === m.id}
                aria-controls={`dd-${m.id}`}
                className={`${topClass(isActive(m.url) || dropdown === m.id)} inline-flex items-center gap-1`}
              >
                {m.label}
                <span aria-hidden className={`text-[10px] transition-transform ${dropdown === m.id ? "rotate-180" : ""}`}>▼</span>
              </button>
              {dropdown === m.id && (
                <div
                  id={`dd-${m.id}`}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 p-2 rounded-xl bg-white text-slate-700 shadow-xl ring-1 ring-black/5 space-y-1.5"
                >
                  {m.subs.map((s) => {
                    const active = pathname === s.href;
                    return (
                      <Link
                        key={s.href}
                        href={s.href}
                        onClick={() => setDropdown(null)}
                        aria-current={active ? "page" : undefined}
                        className={`block px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                          active
                            ? "sp-gradient text-white border-transparent font-semibold"
                            : "border-slate-200 hover:border-brand hover:bg-cream hover:text-brand-deep"
                        }`}
                      >
                        {s.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ),
        )}
      </nav>

      {/* ปุ่มเมนูมือถือ */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? labels.closeMenu : labels.openMenu}
        className="lg:hidden shrink-0 w-10 h-10 grid place-items-center rounded-lg bg-white/15 hover:bg-white/25 text-xl"
      >
        {open ? "✕" : "☰"}
      </button>

      {/* แผงเมนูมือถือ */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label={labels.mainMenu}
          className="lg:hidden absolute left-0 right-0 top-full bg-white text-slate-800 shadow-xl border-t-4 border-brand max-h-[80vh] overflow-y-auto"
        >
          <ul className="max-w-6xl mx-auto px-4 py-2 divide-y divide-slate-100">
            {items.map((m) => (
              <li key={m.id}>
                {m.subs.length === 0 ? (
                  <Link
                    href={m.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(m.url) ? "page" : undefined}
                    className={`block px-2 py-3 ${isActive(m.url) ? "text-brand-deep font-semibold" : "hover:text-brand-deep"}`}
                  >
                    {m.label}
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setExpanded((e) => (e === m.id ? null : m.id))}
                      aria-expanded={expanded === m.id}
                      className={`w-full flex items-center justify-between px-2 py-3 text-left ${
                        isActive(m.url) ? "text-brand-deep font-semibold" : "hover:text-brand-deep"
                      }`}
                    >
                      {m.label}
                      <span aria-hidden className={`text-xs transition-transform ${expanded === m.id ? "rotate-180" : ""}`}>▼</span>
                    </button>
                    {expanded === m.id && (
                      <div className="pb-3 pl-2 grid gap-1.5">
                        {m.subs.map((s) => {
                          const active = pathname === s.href;
                          return (
                            <Link
                              key={s.href}
                              href={s.href}
                              onClick={() => setOpen(false)}
                              aria-current={active ? "page" : undefined}
                              className={`block px-3 py-2 rounded-lg border text-sm ${
                                active ? "sp-gradient text-white border-transparent font-semibold" : "border-slate-200 hover:border-brand hover:text-brand-deep"
                              }`}
                            >
                              {s.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
