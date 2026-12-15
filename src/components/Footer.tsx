import Link from "next/link";
import { getLayoutData } from "@/lib/site";
import { pick } from "@/lib/i18n";

/** ท้ายเว็บ — อ่านชื่อเว็บ/โลโก้/เวลาทำการ/เครดิตจากตั้งค่าเว็บเอง (ใช้ได้ทุกหน้าโดยไม่ต้องส่ง prop) */
export default async function Footer() {
  const { setting: s, name, nameAlt, logo, lang, t } = await getLayoutData();
  const year = new Date().getFullYear() + (lang === "th" ? 543 : 0);
  const officeHours = pick(lang, s?.officeHours, s?.officeHoursEn);
  const credit = pick(lang, s?.footerCredit, s?.footerCreditEn);

  const links = [
    { href: "/", label: t.homeMenu },
    { href: "/news", label: t.news },
    { href: "/activities", label: t.activities },
    { href: "/personnel", label: t.personnel },
    { href: "/documents", label: t.documents },
    { href: "/eservice", label: t.eservice },
  ];

  return (
    <footer className="bg-ink text-stone-300">
      <div className="h-1 sp-gradient" aria-hidden />
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" className="w-14 h-14 rounded-full bg-white object-contain shrink-0" />
          <div>
            <p className="font-semibold text-white leading-snug">{name}</p>
            {nameAlt && <p className="text-sm text-stone-400 mt-1">{nameAlt}</p>}
          </div>
        </div>

        <nav aria-label={t.footerLinks}>
          <p className="text-sm font-semibold text-white mb-3">{t.quickMenu}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand-soft transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm space-y-2">
          <p className="font-semibold text-white mb-3">{t.contactShort}</p>
          {s?.phone && <p>☎ {s.phone}</p>}
          {officeHours && <p>🕗 {officeHours}</p>}
          <p>
            <Link href="/#contact" className="hover:text-brand-soft">{t.contactAll} →</Link>
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="text-center md:text-left space-y-1">
            {credit && <p className="text-stone-400">{credit}</p>}
            <p>© {year} {name}. {t.rightsReserved}</p>
          </div>
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {[
              { href: "/privacy-policy", label: t.privacy },
              { href: "/terms-of-service", label: t.terms },
              { href: "/login", label: t.adminLogin },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-lg border border-white/25 bg-white/5 text-stone-200 font-medium hover:bg-brand hover:border-brand hover:text-white transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
