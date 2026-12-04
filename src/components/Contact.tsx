import { safeHref } from "@/lib/url";
import type { Dict } from "@/lib/i18n";

type Setting = {
  siteName: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  facebookUrl?: string | null;
  mapEmbedUrl?: string | null;
  officeHours?: string | null;
};

/** ลิงก์ที่ Google อนุญาตให้ฝังใน iframe ได้จริง (ลิงก์ /maps/dir, /maps/place ฯลฯ จะถูกปฏิเสธ → กล่องว่าง) */
function isEmbeddableMap(url: string) {
  return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(url) || /[?&]output=embed\b/.test(url);
}

/** ส่วน "ติดต่อเรา" — setting ส่งข้อความตามภาษาที่แสดงมาแล้ว, t = ข้อความหน้าเว็บ */
export default function Contact({ setting, t }: { setting: Setting; t: Dict }) {
  // กันข้อมูลเก่าใน DB ที่อาจเป็น javascript: ฯลฯ
  const facebookUrl = safeHref(setting.facebookUrl);
  const mapUrl = safeHref(setting.mapEmbedUrl, { httpsOnly: true });
  const embedUrl = mapUrl && isEmbeddableMap(mapUrl) ? mapUrl : undefined;
  // ฝังไม่ได้ → ปุ่มเปิดแผนที่ (ใช้ลิงก์ที่ตั้งไว้ หรือค้นหาจากที่อยู่)
  const openMapUrl =
    mapUrl ??
    (setting.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(setting.address)}` : undefined);

  const rows = [
    setting.address && { icon: "📍", label: t.address, value: setting.address },
    setting.phone && { icon: "☎", label: t.phone, value: setting.phone, href: `tel:${setting.phone.replace(/[^\d+]/g, "")}` },
    setting.email && { icon: "✉", label: t.email, value: setting.email, href: `mailto:${setting.email}` },
    setting.officeHours && { icon: "🕗", label: t.officeHours, value: setting.officeHours },
    facebookUrl && { icon: "f", label: "Facebook", value: t.facebookFollow, href: facebookUrl, external: true },
  ].filter(Boolean) as { icon: string; label: string; value: string; href?: string; external?: boolean }[];

  return (
    <section id="contact" className="bg-cream border-t border-line">
      <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16">
        <h2 className="sp-heading text-xl sm:text-2xl font-bold text-slate-800 mb-8">{t.contact}</h2>

        <div className="grid md:grid-cols-5 gap-6">
          <div className="md:col-span-2 bg-white rounded-2xl border border-line p-6 shadow-sm">
            <p className="font-semibold text-slate-800 mb-5 leading-snug">{setting.siteName}</p>
            <ul className="space-y-4">
              {rows.map((r) => (
                <li key={r.label} className="flex gap-3">
                  <span
                    aria-hidden
                    className="w-10 h-10 shrink-0 grid place-items-center rounded-full bg-cream-deep text-brand-deep font-bold"
                  >
                    {r.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-slate-400">{r.label}</div>
                    {r.href ? (
                      <a
                        href={r.href}
                        {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="text-slate-700 hover:text-brand-deep hover:underline break-words"
                      >
                        {r.value}
                      </a>
                    ) : (
                      <div className="text-slate-700 break-words">{r.value}</div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 rounded-2xl overflow-hidden border border-line bg-white shadow-sm min-h-[18rem]">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={t.mapTitle}
                className="w-full h-full min-h-[18rem] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="sp-placeholder h-full min-h-[18rem] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <span className="text-4xl" aria-hidden>🗺</span>
                <p className="text-slate-600 text-sm">{t.mapHint}</p>
                {openMapUrl && (
                  <a
                    href={openMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-lg sp-gradient text-white font-semibold shadow hover:opacity-95"
                  >
                    {t.mapOpen} ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
