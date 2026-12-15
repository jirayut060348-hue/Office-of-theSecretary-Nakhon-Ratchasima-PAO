import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { formatDate, pick } from "@/lib/i18n";
import { safeHref } from "@/lib/url";
import { deptName, deptNameEn } from "@/lib/departments";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DocumentsList from "@/components/DocumentsList";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

/** หน้าของแต่ละฝ่าย: หัวหน้าฝ่าย + กิจกรรม + เอกสาร + ระบบที่ฝ่ายดูแล (ผูกผ่าน departmentId ในหลังบ้าน) */
async function getDepartment(id: string) {
  try {
    return await prisma.personnel.findFirst({
      where: { id, isLead: false, isActive: true },
      include: {
        deptActivities: {
          where: { isActive: true },
          orderBy: [{ eventDate: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
          take: 12,
          include: { _count: { select: { images: true } } },
        },
        deptDocuments: { where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }] },
        deptSystems: { where: { isActive: true }, orderBy: [{ sortOrder: "asc" }] },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [{ name, lang }, d] = await Promise.all([getLayoutData(), getDepartment(id)]);
  if (!d) return { title: name };
  const title = lang === "en" ? deptNameEn(d.positionEn) ?? deptName(d.position) : deptName(d.position);
  return { title: `${title} | ${name}` };
}

export default async function DepartmentPage({ params }: Props) {
  const { id } = await params;
  const [{ lang, t }, d] = await Promise.all([getLayoutData(), getDepartment(id)]);
  if (!d) notFound();

  const title = lang === "en" ? deptNameEn(d.positionEn) ?? deptName(d.position) : deptName(d.position);
  const photo = safeHref(d.photoUrl);
  const docs = d.deptDocuments.map((x) => ({
    id: x.id,
    title: pick(lang, x.title, x.titleEn),
    category: x.category,
    fileUrl: x.fileUrl,
    fileType: x.fileType,
    fileSize: x.fileSize,
    publishedAt: x.publishedAt.toISOString(),
  }));

  const heading = (text: string, count: number) => (
    <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-bold text-ink mb-5">
      <span className="w-1.5 h-7 rounded-full sp-gradient" aria-hidden />
      {text}
      <span className="text-sm font-medium text-slate-400">({count})</span>
    </h2>
  );
  const empty = (text: string) => (
    <p className="text-center text-slate-400 py-8 bg-white rounded-2xl border border-dashed border-line">{text}</p>
  );

  return (
    <main>
      <Navbar />

      {/* ส่วนหัว: ชื่อฝ่าย + หัวหน้าฝ่าย */}
      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-10 sm:py-12 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={pick(lang, d.name, d.nameEn)} className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover bg-white ring-4 ring-white/40 shadow-xl shrink-0" />
          ) : null}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold leading-snug">{title}</h1>
            <p className="mt-2 text-white/85">
              {t.deptHead}: <span className="font-semibold text-white">{pick(lang, d.name, d.nameEn)}</span>
            </p>
            <Link
              href={`/personnel/${d.id}`}
              className="inline-block mt-4 px-5 py-2.5 rounded-lg bg-white text-brand-deep font-semibold shadow hover:bg-cream transition-colors"
            >
              👥 {t.deptViewStructure} →
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-12 space-y-14">
        {/* กิจกรรม */}
        <section aria-labelledby="dept-activities">
          <div id="dept-activities">{heading(t.deptActivities, d.deptActivities.length)}</div>
          {d.deptActivities.length === 0 ? (
            empty(t.deptActivitiesNone)
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {d.deptActivities.map((a) => {
                const img = safeHref(a.imageUrl);
                const at = pick(lang, a.title, a.titleEn);
                return (
                  <Link key={a.id} href={`/activities/${a.id}`} className="sp-card flex flex-col group">
                    <div className="relative aspect-video bg-slate-100 overflow-hidden">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt={at} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-slate-300 text-sm">{t.noImage}</div>
                      )}
                      {a._count.images > 1 && (
                        <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                          🖼 {a._count.images} {t.photos}
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex flex-col gap-2 flex-1">
                      <div className="text-xs font-medium text-brand-deep flex flex-wrap gap-x-2 gap-y-0.5">
                        {a.eventDate && <time dateTime={a.eventDate.toISOString()}>📅 {formatDate(a.eventDate, lang)}</time>}
                        {a.location && <span>📍 {a.location}</span>}
                      </div>
                      <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-brand-deep transition-colors">{at}</h3>
                      <p className="text-sm text-slate-500 line-clamp-3 flex-1">{pick(lang, a.description, a.descriptionEn)}</p>
                      <span className="text-sm font-medium text-brand-deep mt-1">{t.viewDetail} →</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* เอกสาร */}
        <section aria-labelledby="dept-documents">
          <div id="dept-documents">{heading(t.deptDocuments, docs.length)}</div>
          {docs.length === 0 ? (
            empty(t.deptDocumentsNone)
          ) : (
            <DocumentsList
              docs={docs}
              lang={lang}
              labels={{ all: t.documentsAll, notFound: t.documentsNotFound, category: t.documentsCategory, download: t.download }}
            />
          )}
        </section>

        {/* ระบบออนไลน์ */}
        <section aria-labelledby="dept-systems">
          <div id="dept-systems">{heading(t.deptSystems, d.deptSystems.length)}</div>
          {d.deptSystems.length === 0 ? (
            empty(t.deptSystemsNone)
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {d.deptSystems.map((sys) => {
                const icon = safeHref(sys.iconUrl);
                return (
                  <a
                    key={sys.id}
                    href={safeHref(sys.systemUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sp-card p-5 flex flex-col items-center text-center gap-3 group"
                  >
                    {icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={icon} alt="" className="w-14 h-14 object-contain" />
                    ) : (
                      <span aria-hidden className="w-14 h-14 rounded-full sp-gradient text-white grid place-items-center text-2xl">⚙</span>
                    )}
                    <span className="text-sm font-medium text-slate-700 group-hover:text-brand-deep transition-colors">
                      {pick(lang, sys.name, sys.nameEn)} <span aria-hidden className="text-slate-400">↗</span>
                    </span>
                  </a>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <Footer />
    </main>
  );
}
