import Link from "next/link";
import NavMenu from "./NavMenu";

type MenuItem = { id: string; label: string; url: string };

export default function Navbar({
  siteName,
  menus,
}: {
  siteName: string;
  menus: MenuItem[];
}) {
  // แยกชื่อเป็น 2 บรรทัด: "สำนักปลัด" + "องค์การบริหารส่วนจังหวัด..." ให้อ่านง่ายและไม่เบียดเมนู
  const [first, ...rest] = siteName.startsWith("สำนักปลัด")
    ? ["สำนักปลัด", siteName.slice("สำนักปลัด".length)]
    : [siteName];

  return (
    <header className="sp-gradient text-white shadow-md sticky top-0 z-40">
      <div className="relative max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0" aria-label={`${siteName} — หน้าแรก`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt=""
            className="w-11 h-11 rounded-full bg-white object-contain shrink-0 ring-2 ring-white/40"
          />
          <span className="min-w-0 leading-tight">
            <span className="block font-bold text-base sm:text-lg truncate">{first}</span>
            {rest.length > 0 && (
              <span className="block text-[11px] sm:text-xs text-white/85 truncate">{rest.join("")}</span>
            )}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <NavMenu menus={menus} />
        </div>
      </div>
    </header>
  );
}
