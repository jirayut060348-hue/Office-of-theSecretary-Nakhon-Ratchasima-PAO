import Link from "next/link";
import NavMenu from "./NavMenu";
import LangSwitch from "./LangSwitch";
import PopupModal, { type PopupItem } from "./PopupModal";
import { getLayoutData } from "@/lib/site";
import { getActivePopups } from "@/lib/popup";
import { pick } from "@/lib/i18n";
import { safeHref } from "@/lib/url";

/** แถบเมนูบนสุด — อ่านชื่อเว็บ/โลโก้/เมนู/ภาษาจากตั้งค่าเว็บเอง + ป๊อปอัพประกาศ (อยู่ในทุกหน้าสาธารณะ) */
export default async function Navbar() {
  const [{ name, logo, menus, lang, t, langSwitcher }, activePopups] = await Promise.all([getLayoutData(), getActivePopups()]);

  const popups: PopupItem[] = activePopups.flatMap((p) => {
    const imageUrl = safeHref(p.imageUrl);
    if (!imageUrl) return [];
    return [{
      id: p.id,
      version: p.updatedAt.getTime(),
      title: pick(lang, p.title, p.titleEn) || "",
      imageUrl,
      linkUrl: safeHref(p.linkUrl),
      linkNewTab: p.linkNewTab,
      showOn: p.showOn,
      frequency: p.frequency,
    }];
  });

  // ภาษาไทย: แยกชื่อเป็น 2 บรรทัด "สำนักปลัด" + "องค์การบริหารส่วนจังหวัด..." ให้อ่านง่ายและไม่เบียดเมนู
  const [first, ...rest] =
    lang === "th" && name.startsWith("สำนักปลัด") ? ["สำนักปลัด", name.slice("สำนักปลัด".length)] : [name];

  return (
    <>
    <header className="sp-gradient text-white shadow-md sticky top-0 z-40">
      <div className="relative max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0" aria-label={`${name} — ${t.home}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logo}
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
          <NavMenu
            menus={menus}
            labels={{ mainMenu: t.mainMenu, openMenu: t.openMenu, closeMenu: t.closeMenu, login: t.login, loginStaff: t.loginStaff }}
          />
          {langSwitcher && <LangSwitch lang={lang} label={t.language} />}
        </div>
      </div>
    </header>
    {popups.length > 0 && (
      <PopupModal popups={popups} labels={{ label: t.popupLabel, close: t.popupClose }} />
    )}
    </>
  );
}
