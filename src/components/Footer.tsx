import Link from "next/link";
import { getSiteSetting } from "@/lib/siteSettings";

const LINKS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/news", label: "ข่าวประชาสัมพันธ์" },
  { href: "/activities", label: "กิจกรรม" },
  { href: "/personnel", label: "ทำเนียบบุคลากร" },
  { href: "/documents", label: "เอกสารดาวน์โหลด" },
  { href: "/eservice", label: "E-Service" },
];

/** ท้ายเว็บ — อ่านเวลาทำการ/เครดิตผู้พัฒนาจากตั้งค่าเว็บเอง (ใช้ได้ทุกหน้าโดยไม่ต้องส่ง prop เพิ่ม) */
export default async function Footer({ siteName }: { siteName: string }) {
  const s = await getSiteSetting();
  const year = new Date().getFullYear() + 543;

  return (
    <footer className="bg-[#1c1917] text-stone-300">
      <div className="h-1 sp-gradient" aria-hidden />
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="w-14 h-14 rounded-full bg-white object-contain shrink-0" />
          <div>
            <p className="font-semibold text-white leading-snug">{siteName}</p>
            <p className="text-sm text-stone-400 mt-1">{s?.siteNameEn ?? "Office of the Secretary, Nakhon Ratchasima PAO"}</p>
          </div>
        </div>

        <nav aria-label="ลิงก์ท้ายเว็บ">
          <p className="text-sm font-semibold text-white mb-3">เมนูลัด</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-[#f0a35a] transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm space-y-2">
          <p className="font-semibold text-white mb-3">ติดต่อ</p>
          {s?.phone && <p>☎ {s.phone}</p>}
          {s?.officeHours && <p>🕗 {s.officeHours}</p>}
          <p>
            <Link href="/#contact" className="hover:text-[#f0a35a]">ดูช่องทางติดต่อทั้งหมด →</Link>
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="text-center md:text-left space-y-1">
            {s?.footerCredit && <p className="text-stone-400">{s.footerCredit}</p>}
            <p>© {year} {siteName}. สงวนลิขสิทธิ์</p>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <li><Link href="/privacy-policy" className="hover:text-[#f0a35a]">นโยบายความเป็นส่วนตัว</Link></li>
            <li><Link href="/terms-of-service" className="hover:text-[#f0a35a]">เงื่อนไขการใช้งาน</Link></li>
            <li><Link href="/login" className="hover:text-[#f0a35a]">เข้าสู่ระบบจัดการ</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
