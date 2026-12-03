import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { THAI_MONTHS, thaiDate, thaiDateRange, thaiYearOf } from "@/lib/date";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DateFilter from "@/components/DateFilter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "กิจกรรม | สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  description: "ภาพกิจกรรมและการดำเนินงานต่าง ๆ ของสำนักปลัด อบจ.นครราชสีมา",
};

const PAGE_SIZE = 9;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** อ่านตัวเลขจาก query (?y=2026) — ไม่ใช่ตัวเลข/อยู่นอกช่วง → undefined */
function num(v: string | string[] | undefined, min: number, max: number): number | undefined {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

async function getYears(): Promise<number[]> {
  try {
    const agg = await prisma.activity.aggregate({
      where: { isActive: true },
      _min: { eventDate: true },
      _max: { eventDate: true },
    });
    if (!agg._min.eventDate || !agg._max.eventDate) return [];
    const from = thaiYearOf(agg._min.eventDate);
    const to = thaiYearOf(agg._max.eventDate);
    return Array.from({ length: to - from + 1 }, (_, i) => to - i);
  } catch {
    return [];
  }
}

export default async function ActivitiesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const y = num(sp.y, 1900, 2600);
  const m = y ? num(sp.m, 1, 12) : undefined;
  const d = y && m ? num(sp.d, 1, new Date(y, m, 0).getDate()) : undefined;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) || "";
  const page = num(sp.page, 1, 10000) ?? 1;

  const where: Prisma.ActivityWhereInput = {
    isActive: true,
    ...(y ? { eventDate: thaiDateRange(y, m, d) } : {}),
    // ค้นหาได้ทั้งชื่อกิจกรรมและสถานที่
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [{ setting, menus }, years, result] = await Promise.all([
    getLayoutData(),
    getYears(),
    (async () => {
      try {
        const [total, items] = await Promise.all([
          prisma.activity.count({ where }),
          prisma.activity.findMany({
            where,
            orderBy: [{ eventDate: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
            include: { _count: { select: { images: true } } },
          }),
        ]);
        return { total, items };
      } catch {
        return { total: 0, items: [] };
      }
    })(),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  // ข้อความสรุปตัวกรอง เช่น "วันที่ 2 ธันวาคม 2569"
  let filterLabel = "";
  if (y && m && d) filterLabel = `วันที่ ${d} ${THAI_MONTHS[m - 1]} ${y + 543}`;
  else if (y && m) filterLabel = `เดือน${THAI_MONTHS[m - 1]} ${y + 543}`;
  else if (y) filterLabel = `ปี ${y + 543}`;

  // ลิงก์เปลี่ยนหน้า โดยคงตัวกรองเดิมไว้
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (y) params.set("y", String(y));
    if (m) params.set("m", String(m));
    if (d) params.set("d", String(d));
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/activities?${qs}` : "/activities";
  };

  return (
    <main>
      <Navbar siteName={setting.siteName} menus={menus} />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">กิจกรรม</h1>
          <p className="mt-2 text-sm text-white/80">ภาพกิจกรรมและการดำเนินงานต่าง ๆ ของสำนักปลัด อบจ.นครราชสีมา</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-5 flex gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-[#b4560c]">หน้าหลัก</Link>
          <span>/</span>
          <span className="text-slate-500">กิจกรรม</span>
        </nav>

        {/* key: รีเซ็ตค่าในตัวกรองให้ตรงกับ URL เมื่อกดลิงก์ "ดูกิจกรรมทั้งหมด" ฯลฯ */}
        <DateFilter
          key={`${y}-${m}-${d}-${q}`}
          basePath="/activities"
          searchLabel="ค้นหาชื่อกิจกรรม / สถานที่"
          ariaLabel="ค้นหากิจกรรม"
          years={years}
          initial={{ y, m, d, q }}
        />

        <p className="mt-6 mb-4 text-sm text-slate-500" aria-live="polite">
          {filterLabel || q ? (
            <>
              ผลการค้นหา{filterLabel && <> กิจกรรม<strong className="text-slate-700">{filterLabel}</strong></>}
              {q && <> คำค้น “<strong className="text-slate-700">{q}</strong>”</>}
              {" "}— พบ <strong className="text-slate-700">{result.total}</strong> รายการ
            </>
          ) : (
            <>กิจกรรมทั้งหมด <strong className="text-slate-700">{result.total}</strong> รายการ</>
          )}
        </p>

        {result.items.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-slate-200 rounded-xl">
            <div className="text-4xl mb-3" aria-hidden>📷</div>
            <p className="text-slate-500">ไม่พบกิจกรรมตามเงื่อนไขที่เลือก</p>
            {(filterLabel || q) && (
              <Link href="/activities" className="inline-block mt-3 text-sm text-[#b4560c] hover:underline">ดูกิจกรรมทั้งหมด</Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.items.map((a) => {
              const img = safeHref(a.imageUrl);
              return (
                <Link key={a.id} href={`/activities/${a.id}`} className="sp-card flex flex-col group">
                  <div className="relative aspect-video bg-slate-100 overflow-hidden">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt={a.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-slate-300 text-sm">ไม่มีรูปภาพ</div>
                    )}
                    {a._count.images > 1 && (
                      <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                        🖼 {a._count.images} รูป
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <div className="text-xs font-medium text-[#b4560c] flex flex-wrap gap-x-2 gap-y-0.5">
                      {a.eventDate && (
                        <time dateTime={a.eventDate.toISOString()}>📅 {thaiDate(a.eventDate)}</time>
                      )}
                      {a.location && <span>📍 {a.location}</span>}
                    </div>
                    <h2 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-[#b4560c] transition-colors">{a.title}</h2>
                    <p className="text-sm text-slate-500 line-clamp-3 flex-1">{a.description}</p>
                    <span className="text-sm font-medium text-[#b4560c] mt-1">ดูรายละเอียด →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="flex justify-center items-center gap-1 mt-10" aria-label="เปลี่ยนหน้า">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:border-[#e06c12]">‹ ก่อนหน้า</Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === page ? "page" : undefined}
                className={`w-10 h-10 grid place-items-center rounded-lg text-sm border ${
                  p === page ? "bg-[#e06c12] text-white border-[#e06c12]" : "border-slate-200 text-slate-600 hover:border-[#e06c12]"
                }`}
              >
                {p}
              </Link>
            ))}
            {page < totalPages && (
              <Link href={pageHref(page + 1)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:border-[#e06c12]">ถัดไป ›</Link>
            )}
          </nav>
        )}
      </div>

      <Footer siteName={setting.siteName} />
    </main>
  );
}
