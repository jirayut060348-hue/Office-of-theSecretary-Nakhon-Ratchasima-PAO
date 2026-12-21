import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { formatDate, pick } from "@/lib/i18n";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DeptBadge, { deptBadgeSelect } from "@/components/DeptBadge";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

async function getNews(id: string) {
  try {
    // แสดงเฉพาะข่าวที่เผยแพร่ (ข่าวที่ซ่อนอยู่ → 404)
    return await prisma.news.findFirst({
      where: { id, isActive: true },
      include: { images: { orderBy: { sortOrder: "asc" } }, department: deptBadgeSelect },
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
  const [news, { lang, t }] = await Promise.all([getNews(id), getLayoutData()]);
  if (!news) return { title: t.newsMissing };
  return {
    title: `${pick(lang, news.title, news.titleEn)} | ${t.news}`,
    description: pick(lang, news.content, news.contentEn).slice(0, 160),
  };
}

export default async function NewsDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const [{ lang, t }, news, others] = await Promise.all([getLayoutData(), getNews(id), getOtherNews(id)]);
  if (!news) notFound();

  const title = pick(lang, news.title, news.titleEn);

  // รูปปก + แกลเลอรี ไม่ให้ซ้ำ และเก็บเฉพาะ URL ที่ปลอดภัย
  const gallery = [...(news.imageUrl ? [news.imageUrl] : []), ...news.images.map((i) => i.imageUrl)]
    .map((u) => safeHref(u))
    .filter((v, idx, arr): v is string => !!v && arr.indexOf(v) === idx);
  const img = gallery[0];

  return (
    <main>
      <Navbar />

      <article className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex flex-wrap gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-brand-deep">{t.home}</Link>
          <span>/</span>
          <Link href="/news" className="hover:text-brand-deep">{t.news}</Link>
          <span>/</span>
          <span className="text-slate-500">{t.detail}</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">{title}</h1>
        <time dateTime={news.publishedAt.toISOString()} className="block mt-3 text-sm font-medium text-brand-deep">
          📅 {formatDate(news.publishedAt, lang)}
        </time>
        {news.department && (
          <div className="mt-4">
            <DeptBadge dept={news.department} lang={lang} label={t.deptPostedBy} />
          </div>
        )}

        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={title} className="w-full rounded-xl mt-6 border border-slate-100" />
        )}

        <div className="mt-6 text-slate-700 leading-relaxed whitespace-pre-line">{pick(lang, news.content, news.contentEn)}</div>

        {/* รูปประกอบที่เหลือ — กดเพื่อเปิดรูปเต็มในแท็บใหม่ */}
        {gallery.length > 1 && (
          <>
            <h2 className="mt-10 mb-3 font-semibold text-slate-800">{t.newsGallery} ({gallery.length} {t.photos})</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {gallery.slice(1).map((src, i) => (
                <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="block group overflow-hidden rounded-lg border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${title} ${t.imageNo} ${i + 2}`} loading="lazy" className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-105" />
                </a>
              ))}
            </div>
          </>
        )}

        <div className="mt-10 pt-6 border-t border-slate-100">
          <Link href="/news" className="text-brand-deep hover:underline text-sm">← {t.newsBack}</Link>
        </div>
      </article>

      {others.length > 0 && (
        <section className="bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-4 py-10">
            <h2 className="sp-heading text-lg font-bold text-slate-800 mb-6">{t.newsOther}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {others.map((o) => (
                <Link key={o.id} href={`/news/${o.id}`} className="sp-card p-4 flex flex-col gap-1.5 group">
                  <time dateTime={o.publishedAt.toISOString()} className="text-xs font-medium text-brand-deep">📅 {formatDate(o.publishedAt, lang)}</time>
                  <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-brand-deep transition-colors">{pick(lang, o.title, o.titleEn)}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
