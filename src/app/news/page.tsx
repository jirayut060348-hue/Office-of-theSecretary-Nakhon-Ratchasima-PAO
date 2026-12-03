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
  title: "ข่าวประชาสัมพันธ์ | สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  description: "ข่าวประชาสัมพันธ์ ประกาศ และความเคลื่อนไหวของสำนักปลัด อบจ.นครราชสีมา",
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
    const agg = await prisma.news.aggregate({
      where: { isActive: true },
      _min: { publishedAt: true },
      _max: { publishedAt: true },
    });
    if (!agg._min.publishedAt || !agg._max.publishedAt) return [];
    const from = thaiYearOf(agg._min.publishedAt);
    const to = thaiYearOf(agg._max.publishedAt);
    return Array.from({ length: to - from + 1 }, (_, i) => to - i);
  } catch {
    return [];
  }
}

export default async function NewsListPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const y = num(sp.y, 1900, 2600);
  const m = y ? num(sp.m, 1, 12) : undefined;
  const d = y && m ? num(sp.d, 1, new Date(y, m, 0).getDate()) : undefined;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) || "";
  const page = num(sp.page, 1, 10000) ?? 1;

  const where: Prisma.NewsWhereInput = {
    isActive: true,
    ...(y ? { publishedAt: thaiDateRange(y, m, d) } : {}),
    ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
  };

  const [{ setting, menus }, years, result] = await Promise.all([
    getLayoutData(),
    getYears(),
    (async () => {
      try {
        const [total, items] = await Promise.all([
          prisma.news.count({ where }),
          prisma.news.findMany({
            where,
            orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
          }),
        ]);
        return { total, items };
      } catch {
        return { total: 0, items: [] };
      }
    })(),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  // ข้อความสรุปตัวกรอง เช่น "ข่าววันที่ 2 ธันวาคม 2569"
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
    return qs ? `/news?${qs}` : "/news";
  };

  return (
    <main>
      <Navbar siteName={setting.siteName} menus={menus} />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">ข่าวประชาสัมพันธ์</h1>
          <p className="mt-2 text-sm text-white/80">ประกาศ ข่าวสาร และความเคลื่อนไหวของสำนักปลัด อบจ.นครราชสีมา</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-5 flex gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-[#b4560c]">หน้าหลัก</Link>
          <span>/</span>
          <span className="text-slate-500">ข่าวประชาสัมพันธ์</span>
        </nav>

        {/* key: รีเซ็ตค่าในตัวกรองให้ตรงกับ URL เมื่อกดลิงก์ "ดูข่าวทั้งหมด" ฯลฯ */}
        <DateFilter key={`${y}-${m}-${d}-${q}`} basePath="/news" searchLabel="ค้นหาหัวข้อข่าว" ariaLabel="ค้นหาข่าว" years={years} initial={{ y, m, d, q }} />

        <p className="mt-6 mb-4 text-sm text-slate-500" aria-live="polite">
          {filterLabel || q ? (
            <>
              ผลการค้นหา{filterLabel && <> ข่าว<strong className="text-slate-700">{filterLabel}</strong></>}
              {q && <> คำค้น “<strong className="text-slate-700">{q}</strong>”</>}
              {" "}— พบ <strong className="text-slate-700">{result.total}</strong> รายการ
            </>
          ) : (
            <>ข่าวทั้งหมด <strong className="text-slate-700">{result.total}</strong> รายการ</>
          )}
        </p>

        {result.items.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-slate-200 rounded-xl">
            <div className="text-4xl mb-3" aria-hidden>📰</div>
            <p className="text-slate-500">ไม่พบข่าวตามเงื่อนไขที่เลือก</p>
            {(filterLabel || q) && (
              <Link href="/news" className="inline-block mt-3 text-sm text-[#b4560c] hover:underline">ดูข่าวทั้งหมด</Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.items.map((n) => {
              const img = safeHref(n.imageUrl);
              return (
                <Link key={n.id} href={`/news/${n.id}`} className="sp-card flex flex-col group">
                  <div className="aspect-video bg-slate-100 overflow-hidden">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt={n.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-slate-300 text-sm">ไม่มีรูปภาพ</div>
                    )}
                  </div>
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <time dateTime={n.publishedAt.toISOString()} className="text-xs font-medium text-[#b4560c]">
                      📅 {thaiDate(n.publishedAt)}
                    </time>
                    <h2 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-[#b4560c] transition-colors">{n.title}</h2>
                    <p className="text-sm text-slate-500 line-clamp-3 flex-1">{n.content}</p>
                    <span className="text-sm font-medium text-[#b4560c] mt-1">อ่านต่อ →</span>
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
