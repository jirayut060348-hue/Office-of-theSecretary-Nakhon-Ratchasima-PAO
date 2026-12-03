import Link from "next/link";

// ทางลัดบริการหลัก — แสดงใต้ hero ให้ประชาชนเข้าถึงได้ในคลิกเดียว
const QUICK_LINKS = [
  { href: "/news", icon: "📰", label: "ข่าวประชาสัมพันธ์" },
  { href: "/activities", icon: "📷", label: "กิจกรรม" },
  { href: "/eservice", icon: "💻", label: "E-Service" },
  { href: "/documents", icon: "📄", label: "เอกสารดาวน์โหลด" },
  { href: "/personnel", icon: "👥", label: "ทำเนียบบุคลากร" },
  { href: "/#contact", icon: "☎", label: "ติดต่อเรา" },
];

export default function Hero({
  siteName,
  siteNameEn,
  description,
}: {
  siteName: string;
  siteNameEn?: string | null;
  description?: string | null;
}) {
  return (
    <>
      <section className="sp-hero text-white">
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-24 sm:pt-16 sm:pb-28 flex flex-col md:flex-row items-center gap-6 md:gap-10 text-center md:text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="ตราสัญลักษณ์ องค์การบริหารส่วนจังหวัดนครราชสีมา"
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-white object-contain shadow-2xl ring-4 ring-white/30 shrink-0"
          />
          <div className="min-w-0">
            <p className="inline-block text-xs sm:text-sm font-medium bg-white/15 rounded-full px-3 py-1 mb-3">
              ยินดีต้อนรับสู่เว็บไซต์
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold leading-snug text-balance">{siteName}</h1>
            {siteNameEn && <p className="mt-2 text-white/85 text-sm sm:text-base">{siteNameEn}</p>}
            {description && <p className="mt-4 text-white/80 text-sm sm:text-base max-w-2xl">{description}</p>}
            <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-3">
              <Link
                href="/eservice"
                className="px-5 py-2.5 rounded-lg bg-white text-[#b4560c] font-semibold shadow hover:bg-[#fdf6ec] transition-colors"
              >
                ใช้บริการออนไลน์ →
              </Link>
              <Link
                href="/news"
                className="px-5 py-2.5 rounded-lg border border-white/60 text-white font-semibold hover:bg-white/10 transition-colors"
              >
                ข่าวล่าสุด
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ทางลัดบริการ — วางทับขอบล่างของ hero */}
      <nav aria-label="ทางลัดบริการ" className="relative z-10 max-w-6xl mx-auto px-4 -mt-14 sm:-mt-16">
        <ul className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 bg-white rounded-2xl shadow-lg border border-[#ecdcc6] p-2 sm:p-3">
          {QUICK_LINKS.map((q) => (
            <li key={q.href}>
              <Link
                href={q.href}
                className="h-full flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 sm:py-4 text-center hover:bg-[#fdf6ec] transition-colors group"
              >
                <span
                  aria-hidden
                  className="w-11 h-11 sm:w-12 sm:h-12 grid place-items-center rounded-full bg-[#f6e8d4] text-xl sm:text-2xl group-hover:scale-110 transition-transform"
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
