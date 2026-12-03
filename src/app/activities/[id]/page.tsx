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

async function getActivity(id: string) {
  try {
    // แสดงเฉพาะกิจกรรมที่เผยแพร่ (ที่ซ่อนอยู่ → 404)
    return await prisma.activity.findFirst({
      where: { id, isActive: true },
      include: { images: { orderBy: { sortOrder: "asc" } } },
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
  const activity = await getActivity(id);
  if (!activity) return { title: "ไม่พบกิจกรรม" };
  return {
    title: `${activity.title} | กิจกรรม`,
    description: activity.description.slice(0, 160),
  };
}

export default async function ActivityDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const [{ setting, menus }, activity, others] = await Promise.all([
    getLayoutData(),
    getActivity(id),
    getOtherActivities(id),
  ]);
  if (!activity) notFound();

  // รวมรูปปก + แกลเลอรี ไม่ให้ซ้ำ และเก็บเฉพาะ URL ที่ปลอดภัย
  const gallery = [
    ...(activity.imageUrl ? [activity.imageUrl] : []),
    ...activity.images.map((i) => i.imageUrl),
  ]
    .map((u) => safeHref(u))
    .filter((v, idx, arr): v is string => !!v && arr.indexOf(v) === idx);

  return (
    <main>
      <Navbar siteName={setting.siteName} menus={menus} />

      <article className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex flex-wrap gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-[#b4560c]">หน้าหลัก</Link>
          <span>/</span>
          <Link href="/activities" className="hover:text-[#b4560c]">กิจกรรม</Link>
          <span>/</span>
          <span className="text-slate-500">รายละเอียด</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">{activity.title}</h1>

        <div className="mt-3 text-sm font-medium text-[#b4560c] flex flex-wrap gap-x-4 gap-y-1">
          {activity.eventDate && (
            <time dateTime={activity.eventDate.toISOString()}>📅 {thaiDate(activity.eventDate)}</time>
          )}
          {activity.location && <span>📍 {activity.location}</span>}
        </div>

        {gallery[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gallery[0]} alt={activity.title} className="w-full rounded-xl mt-6 border border-slate-100" />
        )}

        <div className="mt-6 text-slate-700 leading-relaxed whitespace-pre-line">{activity.description}</div>

        {/* แกลเลอรีรูปที่เหลือ — กดเพื่อเปิดรูปเต็มในแท็บใหม่ */}
        {gallery.length > 1 && (
          <>
            <h2 className="mt-10 mb-3 font-semibold text-slate-800">ภาพกิจกรรม ({gallery.length} รูป)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {gallery.slice(1).map((src, i) => (
                <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="block group overflow-hidden rounded-lg border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${activity.title} ภาพที่ ${i + 2}`} loading="lazy" className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-105" />
                </a>
              ))}
            </div>
          </>
        )}

        <div className="mt-10 pt-6 border-t border-slate-100">
          <Link href="/activities" className="text-[#b4560c] hover:underline text-sm">← กลับไปหน้ากิจกรรมทั้งหมด</Link>
        </div>
      </article>

      {others.length > 0 && (
        <section className="bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-4 py-10">
            <h2 className="sp-heading text-lg font-bold text-slate-800 mb-6">กิจกรรมอื่น ๆ</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {others.map((o) => (
                <Link key={o.id} href={`/activities/${o.id}`} className="sp-card p-4 flex flex-col gap-1.5 group">
                  {o.eventDate && (
                    <time dateTime={o.eventDate.toISOString()} className="text-xs font-medium text-[#b4560c]">📅 {thaiDate(o.eventDate)}</time>
                  )}
                  <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-[#b4560c] transition-colors">{o.title}</h3>
                  {o.location && <p className="text-xs text-slate-500">📍 {o.location}</p>}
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
