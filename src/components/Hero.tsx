import Link from "next/link";
import { getLayoutData } from "@/lib/site";
import { pick } from "@/lib/i18n";
import { safeHref } from "@/lib/url";

/** หน่วงเวลาอนิเมชั่น (ms) — ใช้กับ .sp-anim-up / .sp-anim-pop ใน globals.css */
const d = (ms: number) => ({ "--sp-d": `${ms}ms` }) as React.CSSProperties;

/** ส่วนหัวหน้าแรก — ชื่อเว็บ/คำอธิบาย/โลโก้/รูปพื้นหลัง อ่านจากตั้งค่าเว็บตามภาษาที่แสดง */
export default async function Hero() {
  const { setting: s, name, nameAlt, logo, lang, t, menus, departments } = await getLayoutData();
  const description = pick(lang, s?.description, s?.descriptionEn);
  const headerImage = safeHref(s?.headerImageUrl);

  // ทางลัดบริการหลัก — แสดงใต้ hero ให้ประชาชนเข้าถึงได้ในคลิกเดียว
  // เรียงตามลำดับเมนูด้านบน (ตั้งค่าเมนูเปลี่ยนลำดับ → ทางลัดเปลี่ยนตาม) · ที่ไม่มีในเมนูไปอยู่ท้าย
  const menuOrder = (href: string) => {
    const i = menus.findIndex((m) => m.url === href);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  const quickLinks = [
    { href: "/news", icon: "📰", label: t.news },
    { href: "/activities", icon: "📷", label: t.activities },
    { href: "/eservice", icon: "💻", label: t.eservice },
    { href: "/documents", icon: "📄", label: t.documents },
    { href: "/personnel", icon: "👥", label: t.personnel },
    { href: "/#contact", icon: "☎", label: t.contact },
  ].sort((a, b) => menuOrder(a.href) - menuOrder(b.href));

  return (
    <>
      <section
        className="sp-hero text-white bg-cover bg-center"
        // มีรูปส่วนหัว → วางรูปไว้ใต้สีธีมโปร่งแสง ให้ตัวอักษรยังอ่านง่าย
        style={
          headerImage
            ? {
                backgroundImage: `linear-gradient(135deg, color-mix(in srgb, var(--brand-deep) 88%, transparent) 0%, color-mix(in srgb, var(--brand) 70%, transparent) 100%), url(${JSON.stringify(headerImage)})`,
              }
            : undefined
        }
      >
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-24 sm:pt-16 sm:pb-28 flex flex-col md:flex-row items-center gap-6 md:gap-10 text-center md:text-left">
          <div className="sp-anim-pop shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo}
              alt={name}
              className="sp-float w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-white object-contain shadow-2xl ring-4 ring-white/30"
            />
          </div>
          <div className="min-w-0">
            <p className="sp-anim-up inline-block text-xs sm:text-sm font-medium bg-white/15 rounded-full px-3 py-1 mb-3" style={d(100)}>
              {t.welcome}
            </p>
            <h1 className="sp-anim-up text-2xl sm:text-4xl font-bold leading-snug text-balance" style={d(200)}>{name}</h1>
            {nameAlt && <p className="sp-anim-up mt-2 text-white/85 text-sm sm:text-base" style={d(300)}>{nameAlt}</p>}
            {description && <p className="sp-anim-up mt-4 text-white/80 text-sm sm:text-base max-w-2xl" style={d(400)}>{description}</p>}
            <div className="sp-anim-up mt-6 flex flex-wrap justify-center md:justify-start gap-3" style={d(500)}>
              <Link
                href="/eservice"
                className="px-5 py-2.5 rounded-lg bg-white text-brand-deep font-semibold shadow hover:bg-cream transition-colors"
              >
                {t.useOnline} →
              </Link>
              <Link
                href="/news"
                className="px-5 py-2.5 rounded-lg border border-white/60 text-white font-semibold hover:bg-white/10 transition-colors"
              >
                {t.latestNews}
              </Link>
            </div>

            {/* ปุ่มฝ่ายต่าง ๆ → หน้าของฝ่าย (กิจกรรม / เอกสาร / ระบบ) */}
            {departments.length > 0 && (
              <div className="sp-anim-up mt-6" style={d(600)}>
                <p className="text-xs sm:text-sm text-white/80 mb-2">{t.deptStructures}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  {departments.map((dep) => (
                    <Link
                      key={dep.id}
                      href={`/departments/${dep.id}`}
                      className="px-4 py-2 rounded-full bg-white/15 border border-white/40 text-sm font-medium text-white backdrop-blur-sm hover:bg-white hover:text-brand-deep transition-colors"
                    >
                      {dep.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ทางลัดบริการ — วางทับขอบล่างของ hero */}
      <nav aria-label={t.quickLinks} className="relative z-10 max-w-6xl mx-auto px-4 -mt-14 sm:-mt-16">
        <ul className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 bg-white rounded-2xl shadow-lg border border-line p-2 sm:p-3">
          {quickLinks.map((q, i) => (
            <li key={q.href} className="sp-anim-pop" style={d(550 + i * 70)}>
              <Link
                href={q.href}
                className="h-full flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 sm:py-4 text-center hover:bg-cream transition-colors group"
              >
                <span
                  aria-hidden
                  className="w-11 h-11 sm:w-12 sm:h-12 grid place-items-center rounded-full bg-cream-deep text-xl sm:text-2xl group-hover:scale-110 transition-transform"
                >
                  {q.icon}
                </span>
                <span className="text-xs sm:text-sm font-medium text-slate-700 leading-tight">{q.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
