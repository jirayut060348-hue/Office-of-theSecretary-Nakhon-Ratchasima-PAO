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

async function getActivity(id: string) {
  try {
    // แสดงเฉพาะกิจกรรมที่เผยแพร่ (ที่ซ่อนอยู่ → 404)
    return await prisma.activity.findFirst({
      where: { id, isActive: true },
      include: { images: { orderBy: { sortOrder: "asc" } }, department: deptBadgeSelect },
    });
  } catch {
    return null;
  }
}

async function getOtherActivities(id: string) {
  try {
    return await prisma.activity.findMany({
      where: { isActive: true, id: { not: id } },
      orderBy: [{ eventDate: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      take: 3,
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const [activity, { lang, t }] = await Promise.all([getActivity(id), getLayoutData()]);
  if (!activity) return { title: t.activitiesMissing };
  return {
    title: `${pick(lang, activity.title, activity.titleEn)} | ${t.activities}`,
    description: pick(lang, activity.description, activity.descriptionEn).slice(0, 160),
  };
}

export default async function ActivityDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const [{ lang, t }, activity, others] = await Promise.all([
    getLayoutData(),
    getActivity(id),
    getOtherActivities(id),
  ]);
  if (!activity) notFound();

  const title = pick(lang, activity.title, activity.titleEn);

  // รวมรูปปก + แกลเลอรี ไม่ให้ซ้ำ และเก็บเฉพาะ URL ที่ปลอดภัย
  const gallery = [
    ...(activity.imageUrl ? [activity.imageUrl] : []),
    ...activity.images.map((i) => i.imageUrl),
  ]
    .map((u) => safeHref(u))
    .filter((v, idx, arr): v is string => !!v && arr.indexOf(v) === idx);

  return (
    <main>
      <Navbar />

      <article className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex flex-wrap gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-brand-deep">{t.home}</Link>
          <span>/</span>
          <Link href="/activities" className="hover:text-brand-deep">{t.activities}</Link>
          <span>/</span>
          <span className="text-slate-500">{t.detail}</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">{title}</h1>

        <div className="mt-3 text-sm font-medium text-brand-deep flex flex-wrap gap-x-4 gap-y-1">
          {activity.eventDate && (
            <time dateTime={activity.eventDate.toISOString()}>📅 {formatDate(activity.eventDate, lang)}</time>
          )}
          {activity.location && <span>📍 {activity.location}</span>}
        </div>
        {activity.department && (
          <div className="mt-4">
            <DeptBadge dept={activity.department} lang={lang} label={t.deptPostedBy} />
          </div>
        )}

        {gallery[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gallery[0]} alt={title} className="w-full rounded-xl mt-6 border border-slate-100" />
        )}

        <div className="mt-6 text-slate-700 leading-relaxed whitespace-pre-line">{pick(lang, activity.description, activity.descriptionEn)}</div>

        {/* แกลเลอรีรูปที่เหลือ — กดเพื่อเปิดรูปเต็มในแท็บใหม่ */}
        {gallery.length > 1 && (
          <>
            <h2 className="mt-10 mb-3 font-semibold text-slate-800">{t.activitiesGallery} ({gallery.length} {t.photos})</h2>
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
          <Link href="/activities" className="text-brand-deep hover:underline text-sm">← {t.activitiesBack}</Link>
        </div>
      </article>

      {others.length > 0 && (
        <section className="bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-4 py-10">
            <h2 className="sp-heading text-lg font-bold text-slate-800 mb-6">{t.activitiesOther}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {others.map((o) => (
                <Link key={o.id} href={`/activities/${o.id}`} className="sp-card p-4 flex flex-col gap-1.5 group">
                  {o.eventDate && (
                    <time dateTime={o.eventDate.toISOString()} className="text-xs font-medium text-brand-deep">📅 {formatDate(o.eventDate, lang)}</time>
                  )}
                  <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-brand-deep transition-colors">{pick(lang, o.title, o.titleEn)}</h3>
                  {o.location && <p className="text-xs text-slate-500">📍 {o.location}</p>}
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
