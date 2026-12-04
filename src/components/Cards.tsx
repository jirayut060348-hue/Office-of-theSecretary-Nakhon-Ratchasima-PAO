import Link from "next/link";
import { formatDate, type Lang } from "@/lib/i18n";
import { safeHref } from "@/lib/url";

/* การ์ดข่าว / กิจกรรม — ใช้ซ้ำได้ */
type Item = {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  date?: Date | null;
  location?: string | null; // สถานที่ (กิจกรรม)
  href?: string | null;     // ลิงก์รายละเอียด (ถ้ามี ทั้งการ์ดจะคลิกได้)
};

// วันที่ใช้เวลาไทยเสมอ ให้ตรงกับที่เจ้าหน้าที่เลือกในหลังบ้าน
export function ContentCard({ item, lang = "th", readMore = "อ่านต่อ", logo = "/logo.png" }: { item: Item; lang?: Lang; readMore?: string; logo?: string }) {
  const img = safeHref(item.imageUrl);
  const inner = (
    <>
      <div className="aspect-video bg-slate-100 overflow-hidden">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          // ไม่มีรูป → ตราสัญลักษณ์จาง ๆ บนพื้นครีม (ดูเรียบร้อยกว่ากล่องเทาเปล่า)
          <div className="sp-placeholder w-full h-full grid place-items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="" className="w-16 h-16 object-contain opacity-25" />
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="text-xs font-medium text-brand-deep flex flex-wrap gap-x-2">
          {item.date && <span>📅 {formatDate(item.date, lang)}</span>}
          {item.location && <span>• 📍 {item.location}</span>}
        </div>
        <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-brand-deep transition-colors">{item.title}</h3>
        <p className="text-sm text-slate-500 line-clamp-2 flex-1">{item.content}</p>
        {item.href && <span className="text-sm font-medium text-brand-deep">{readMore} →</span>}
      </div>
    </>
  );

  if (item.href) {
    return (
      <Link href={item.href} className="sp-card flex flex-col group">
        {inner}
      </Link>
    );
  }
  return <article className="sp-card flex flex-col">{inner}</article>;
}

export function CardGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {children}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <p className="text-center text-slate-400 py-10 border border-dashed border-line rounded-xl bg-white/60">
      {text}
    </p>
  );
}
