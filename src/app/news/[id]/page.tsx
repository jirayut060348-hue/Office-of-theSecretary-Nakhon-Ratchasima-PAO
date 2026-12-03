import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { thaiDate } from "@/lib/date";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

async function getNews(id: string) {
  try {
    // แสดงเฉพาะข่าวที่เผยแพร่ (ข่าวที่ซ่อนอยู่ → 404)
    return await prisma.news.findFirst({
      where: { id, isActive: true },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    });
  } catch {
    return null;
  }
}

async function getOtherNews(id: string) {
  try {
    return await prisma.news.findMany({
      where: { isActive: true, id: { not: id } },
      orderBy: { publishedAt: "desc" },
      take: 3,
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const news = await getNews(id);
  if (!news) return { title: "ไม่พบข่าว" };
  return {
    title: `${news.title} | ข่าวประชาสัมพันธ์`,
    description: news.content.slice(0, 160),
  };
}

export default async function NewsDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const [{ setting, menus }, news, others] = await Promise.all([getLayoutData(), getNews(id), getOtherNews(id)]);
  if (!news) notFound();

  // รูปปก + แกลเลอรี ไม่ให้ซ้ำ และเก็บเฉพาะ URL ที่ปลอดภัย
  const gallery = [...(news.imageUrl ? [news.imageUrl] : []), ...news.images.map((i) => i.imageUrl)]
    .map((u) => safeHref(u))
    .filter((v, idx, arr): v is string => !!v && arr.indexOf(v) === idx);
  const img = gallery[0];

  return (
    <main>
      <Navbar siteName={setting.siteName} menus={menus} />

      <article className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex flex-wrap gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-[#b4560c]">หน้าหลัก</Link>
          <span>/</span>
          <Link href="/news" className="hover:text-[#b4560c]">ข่าวประชาสัมพันธ์</Link>
          <span>/</span>
          <span className="text-slate-500">รายละเอียด</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">{news.title}</h1>
        <time dateTime={news.publishedAt.toISOString()} className="block mt-3 text-sm font-medium text-[#b4560c]">
          📅 {thaiDate(news.publishedAt)}
        </time>

        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={news.title} className="w-full rounded-xl mt-6 border border-slate-100" />
        )}

        <div className="mt-6 text-slate-700 leading-relaxed whitespace-pre-line">{news.content}</div>

        {/* รูปประกอบที่เหลือ — กดเพื่อเปิดรูปเต็มในแท็บใหม่ */}
        {gallery.length > 1 && (
          <>
            <h2 className="mt-10 mb-3 font-semibold text-slate-800">ภาพประกอบ ({gallery.length} รูป)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {gallery.slice(1).map((src, i) => (
                <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="block group overflow-hidden rounded-lg border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${news.title} ภาพที่ ${i + 2}`} loading="lazy" className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-105" />
                </a>
              ))}
            </div>
          </>
        )}

        <div className="mt-10 pt-6 border-t border-slate-100">
          <Link href="/news" className="text-[#b4560c] hover:underline text-sm">← กลับไปหน้าข่าวทั้งหมด</Link>
        </div>
      </article>

      {others.length > 0 && (
        <section className="bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-4 py-10">
            <h2 className="sp-heading text-lg font-bold text-slate-800 mb-6">ข่าวอื่น ๆ</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {others.map((o) => (
                <Link key={o.id} href={`/news/${o.id}`} className="sp-card p-4 flex flex-col gap-1.5 group">
                  <time dateTime={o.publishedAt.toISOString()} className="text-xs font-medium text-[#b4560c]">📅 {thaiDate(o.publishedAt)}</time>
                  <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-[#b4560c] transition-colors">{o.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer siteName={setting.siteName} />
    </main>
  );
}
