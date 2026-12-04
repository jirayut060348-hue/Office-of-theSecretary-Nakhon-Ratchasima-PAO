"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { safeHref } from "@/lib/url";

type MenuItem = { id: string; label: string; url: string };

/** เมนูหลัก: จอใหญ่แสดงเป็นแถว / จอเล็กเป็นปุ่ม ☰ เปิด-ปิด + ไฮไลต์หน้าปัจจุบัน */
type Labels = { mainMenu: string; openMenu: string; closeMenu: string; login: string; loginStaff: string };

export default function NavMenu({ menus, labels }: { menus: MenuItem[]; labels: Labels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // เปลี่ยนหน้าแล้วปิดเมนูมือถือ
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (url: string) => {
    if (url.includes("#")) return false;
    if (url === "/") return pathname === "/";
    return pathname === url || pathname.startsWith(url + "/");
  };

  const items = menus
    .map((m) => ({ ...m, href: safeHref(m.url, { allowHash: true }) }))
    .filter((m): m is MenuItem & { href: string } => !!m.href);

  return (
    <>
      {/* จอใหญ่ */}
      <nav className="hidden lg:flex items-center gap-0.5 text-[15px]" aria-label={labels.mainMenu}>
        {items.map((m) => (
          <Link
            key={m.id}
            href={m.href}
            aria-current={isActive(m.url) ? "page" : undefined}
            className={`whitespace-nowrap px-3 py-2 rounded-lg transition-colors ${
              isActive(m.url) ? "bg-white/20 font-semibold" : "hover:bg-white/15"
            }`}
          >
            {m.label}
          </Link>
        ))}
      </nav>

      <Link
        href="/login"
        className="hidden sm:inline-flex shrink-0 items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-brand-deep text-sm font-semibold shadow-sm hover:bg-cream transition-colors"
      >
        <span aria-hidden>🔐</span> {labels.login}
      </Link>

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
          className="lg:hidden absolute left-0 right-0 top-full bg-white text-slate-800 shadow-xl border-t-4 border-brand"
        >
          <ul className="max-w-6xl mx-auto px-4 py-2 divide-y divide-slate-100">
            {items.map((m) => (
              <li key={m.id}>
                <Link
                  href={m.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(m.url) ? "page" : undefined}
                  className={`block px-2 py-3 ${isActive(m.url) ? "text-brand-deep font-semibold" : "hover:text-brand-deep"}`}
                >
                  {m.label}
                </Link>
              </li>
            ))}
            <li className="py-3">
              <Link
                href="/login"
                className="block text-center px-4 py-2.5 rounded-lg sp-gradient text-white font-semibold"
              >
                🔐 {labels.loginStaff}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
