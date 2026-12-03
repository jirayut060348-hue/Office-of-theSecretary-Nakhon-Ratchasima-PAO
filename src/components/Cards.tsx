import Link from "next/link";
import { thaiDate } from "@/lib/date";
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

// ใช้เวลาไทยเสมอ ให้วันที่ตรงกับที่เจ้าหน้าที่เลือกในหลังบ้าน
const formatThaiDate = (d?: Date | null) => thaiDate(d);

export function ContentCard({ item }: { item: Item }) {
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
            <img src="/logo.png" alt="" className="w-16 h-16 opacity-25" />
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="text-xs font-medium text-[#b4560c] flex flex-wrap gap-x-2">
          {item.date && <span>📅 {formatThaiDate(item.date)}</span>}
          {item.location && <span>• 📍 {item.location}</span>}
        </div>
        <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-[#b4560c] transition-colors">{item.title}</h3>
        <p className="text-sm text-slate-500 line-clamp-2 flex-1">{item.content}</p>
        {item.href && <span className="text-sm font-medium text-[#b4560c]">อ่านต่อ →</span>}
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
    <p className="text-center text-slate-400 py-10 border border-dashed border-[#ecdcc6] rounded-xl bg-white/60">
      {text}
    </p>
  );
}
