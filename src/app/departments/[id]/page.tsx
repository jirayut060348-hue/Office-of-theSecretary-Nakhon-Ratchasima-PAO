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

const TEAM_PREVIEW = 8;

/** หน้าของแต่ละฝ่าย: หัวหน้าฝ่าย + บุคลากร + กิจกรรม + เอกสาร + ระบบที่ฝ่ายดูแล (ผูกผ่าน departmentId ในหลังบ้าน) */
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
        structureMembers: { orderBy: [{ level: "asc" }, { sortOrder: "asc" }] },
      },
    });
  } catch {
    return null;
  }
}

async function getOtherDepartments(exceptId: string) {
  try {
    return await prisma.personnel.findMany({
      where: { isLead: false, isActive: true, NOT: { id: exceptId } },
      orderBy: { sortOrder: "asc" },
      select: { id: true, position: true, positionEn: true, name: true, nameEn: true, photoUrl: true },
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [{ name, lang }, d] = await Promise.all([getLayoutData(), getDepartment(id)]);
  if (!d) return { title: name };
  const title = lang === "en" ? deptNameEn(d.positionEn) ?? deptName(d.position) : deptName(d.position);
  return { title: `${title} | ${name}` };
}

/** วงกลมรูปคน — ไม่มีรูป → อักษรตัวแรกของชื่อ */
function Avatar({ src, name, className }: { src: string | null | undefined; name: string; className: string }) {
  const url = safeHref(src);
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name} loading="lazy" className={`${className} rounded-full object-cover bg-slate-100`} />;
  }
  const initial = name.replace(/^(นาย|นางสาว|นาง|ว่าที่\S*|Mr\.?|Mrs\.?|Ms\.?|Miss)\s*/i, "").trim().charAt(0) || "?";
  return (
    <span aria-hidden className={`${className} rounded-full sp-gradient text-white grid place-items-center font-bold`}>
      {initial}
    </span>
  );
}

export default async function DepartmentPage({ params }: Props) {
  const { id } = await params;
  const [{ lang, t }, d, others] = await Promise.all([getLayoutData(), getDepartment(id), getOtherDepartments(id)]);
  if (!d) notFound();

  const title = lang === "en" ? deptNameEn(d.positionEn) ?? deptName(d.position) : deptName(d.position);
  const headName = pick(lang, d.name, d.nameEn);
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
  // ทีมงาน: ไม่นับหัวหน้าฝ่ายซ้ำ (ถ้าในผังใส่ชื่อหัวหน้าไว้ด้วย)
  const team = d.structureMembers.filter((m) => m.name.trim() !== d.name.trim());
  const [featured, ...restActivities] = d.deptActivities;

  const stats = [
    { href: "#dept-team", icon: "👥", label: t.deptPeople, value: team.length },
    { href: "#dept-activities", icon: "📸", label: t.activities, value: d.deptActivities.length },
    { href: "#dept-documents", icon: "📄", label: t.documents, value: docs.length },
    { href: "#dept-systems", icon: "💻", label: t.deptSystems, value: d.deptSystems.length },
  ];

  const heading = (anchor: string, icon: string, text: string, count: number, action?: React.ReactNode) => (
    <div id={anchor} className="scroll-mt-28 flex flex-wrap items-end justify-between gap-3 mb-6">
      <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-bold text-ink">
        <span aria-hidden className="w-11 h-11 rounded-xl sp-gradient text-white grid place-items-center text-xl shadow-md">
          {icon}
        </span>
        {text}
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-sm font-semibold text-slate-500">{count}</span>
      </h2>
      {action}
    </div>
  );
  const empty = (icon: string, text: string) => (
    <div className="text-center py-10 px-4 bg-white rounded-2xl border-2 border-dashed border-line">
      <div aria-hidden className="mx-auto w-16 h-16 rounded-full bg-slate-50 grid place-items-center text-3xl opacity-60">
        {icon}
      </div>
      <p className="mt-3 font-medium text-slate-500">{text}</p>
      <p className="mt-1 text-sm text-slate-400">{t.deptSoon}</p>
    </div>
  );

  return (
    <main className="bg-slate-50/60">
      <Navbar />

      {/* ส่วนหัว: ชื่อฝ่าย + หัวหน้าฝ่าย + สถิติ */}
      <section className="relative overflow-hidden sp-gradient text-white">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-white/10 blur-2xl" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        />

        <div className="relative max-w-6xl mx-auto px-4 pt-6 pb-10 sm:pb-12">
          <nav aria-label="breadcrumb" className="text-sm text-white/75 mb-6">
            <Link href="/" className="hover:text-white hover:underline">
              {t.homeMenu}
            </Link>
            <span className="mx-2" aria-hidden>›</span>
            <Link href="/personnel" className="hover:text-white hover:underline">
              {t.deptStructures}
            </Link>
            <span className="mx-2" aria-hidden>›</span>
            <span className="text-white font-medium">{title}</span>
          </nav>

          <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8 text-center md:text-left">
            <div className="relative shrink-0">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo}
                  alt={headName}
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover object-top bg-white ring-4 ring-white/50 shadow-2xl"
                />
              ) : (
                <Avatar src={null} name={d.name} className="w-32 h-32 sm:w-40 sm:h-40 text-5xl ring-4 ring-white/50 shadow-2xl" />
              )}
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-white text-brand-deep text-xs font-bold shadow">
                {t.deptHead}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm sm:text-base text-white/75">{t.deptSubtitle}</p>
              <h1 className="mt-1 text-3xl sm:text-5xl font-bold leading-tight drop-shadow-sm">{title}</h1>
              <p className="mt-3 text-white/85">
                {t.deptHead}: <span className="font-semibold text-white">{headName}</span>
              </p>
              <div className="mt-5 flex flex-wrap gap-3 justify-center md:justify-start">
                <Link
                  href={`/personnel/${d.id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-brand-deep font-semibold shadow-lg hover:-translate-y-0.5 hover:shadow-xl transition-all"
                >
                  👥 {t.deptViewStructure} →
                </Link>
                {d.deptSystems.length > 0 && (
                  <a
                    href="#dept-systems"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 ring-1 ring-white/40 font-semibold backdrop-blur hover:bg-white/25 transition-colors"
                  >
                    💻 {t.deptSystems}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* สถิติของฝ่าย — กดแล้วเลื่อนไปยังหัวข้อนั้น */}
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((s) => (
              <a
                key={s.href}
                href={s.href}
                className="group flex items-center gap-3 rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur px-4 py-3 hover:bg-white/20 transition-colors"
              >
                <span aria-hidden className="w-10 h-10 rounded-xl bg-white/15 grid place-items-center text-xl">
                  {s.icon}
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-2xl font-bold leading-none">{s.value}</span>
                  <span className="block text-xs sm:text-sm text-white/80 truncate mt-1">{s.label}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* แถบหัวข้อ */}
      <nav aria-label={title} className="bg-white border-b border-line shadow-sm">
        <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto text-sm font-medium">
          {stats.map((s) => (
            <a
              key={s.href}
              href={s.href}
              className="shrink-0 px-4 py-3 text-slate-600 border-b-2 border-transparent hover:text-brand-deep hover:border-brand-deep transition-colors"
            >
              <span aria-hidden>{s.icon}</span> {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14 space-y-16">
        {/* บุคลากรในฝ่าย */}
        <section aria-labelledby="dept-team-title">
          <div id="dept-team-title" className="sr-only">{t.deptTeam}</div>
          {heading(
            "dept-team",
            "👥",
            t.deptTeam,
            team.length,
            team.length > 0 ? (
              <Link href={`/personnel/${d.id}`} className="text-sm font-semibold text-brand-deep hover:underline">
                {t.deptViewStructure} →
              </Link>
            ) : undefined,
          )}
          {team.length === 0 ? (
            empty("👥", t.deptTeamNone)
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {team.slice(0, TEAM_PREVIEW).map((m) => {
                const mn = pick(lang, m.name, m.nameEn);
                const pos = pick(lang, m.position ?? "", m.positionEn);
                const sec = pick(lang, m.section ?? "", m.sectionEn);
                return (
                  <div key={m.id} className="sp-card p-4 flex flex-col items-center text-center gap-2">
                    <Avatar src={m.photoUrl} name={mn} className="w-20 h-20 text-2xl ring-4 ring-slate-100" />
                    <div className="font-semibold text-slate-800 leading-snug">{mn}</div>
                    {pos && <div className="text-xs text-slate-500 line-clamp-2">{pos}</div>}
                    {sec && (
                      <span className="mt-auto px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-brand-deep">
                        {sec}
                      </span>
                    )}
                  </div>
                );
              })}
              {team.length > TEAM_PREVIEW && (
                <Link
                  href={`/personnel/${d.id}`}
                  className="sp-card p-4 flex flex-col items-center justify-center text-center gap-2 text-brand-deep hover:bg-slate-50"
                >
                  <span className="w-20 h-20 rounded-full bg-slate-100 grid place-items-center text-2xl font-bold">
                    +{team.length - TEAM_PREVIEW}
                  </span>
                  <span className="text-sm font-semibold">{t.viewAll} →</span>
                </Link>
              )}
            </div>
          )}
        </section>

        {/* กิจกรรม */}
        <section aria-labelledby="dept-activities-title">
          <div id="dept-activities-title" className="sr-only">{t.deptActivities}</div>
          {heading(
            "dept-activities",
            "📸",
            t.deptActivities,
            d.deptActivities.length,
            <Link href="/activities" className="text-sm font-semibold text-brand-deep hover:underline">
              {t.deptMoreActivities} →
            </Link>,
          )}
          {!featured ? (
            empty("📸", t.deptActivitiesNone)
          ) : (
            <div className="space-y-6">
              {/* กิจกรรมล่าสุด — การ์ดใหญ่ */}
              {(() => {
                const img = safeHref(featured.imageUrl);
                const at = pick(lang, featured.title, featured.titleEn);
                return (
                  <Link href={`/activities/${featured.id}`} className="sp-card grid md:grid-cols-5 overflow-hidden group">
                    <div className="relative md:col-span-3 aspect-video md:aspect-auto md:min-h-[300px] bg-slate-100 overflow-hidden">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt={at} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center text-slate-300">{t.noImage}</div>
                      )}
                      {featured._count.images > 1 && (
                        <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full">
                          🖼 {featured._count.images} {t.photos}
                        </span>
                      )}
                    </div>
                    <div className="md:col-span-2 p-6 flex flex-col gap-3">
                      <span className="self-start px-2.5 py-0.5 rounded-full sp-gradient text-white text-xs font-semibold">
                        {t.activitiesLatest}
                      </span>
                      <h3 className="text-xl font-bold text-slate-800 line-clamp-3 group-hover:text-brand-deep transition-colors">{at}</h3>
                      <div className="text-sm font-medium text-brand-deep flex flex-wrap gap-x-3 gap-y-1">
                        {featured.eventDate && (
                          <time dateTime={featured.eventDate.toISOString()}>📅 {formatDate(featured.eventDate, lang)}</time>
                        )}
                        {featured.location && <span>📍 {featured.location}</span>}
                      </div>
                      <p className="text-slate-500 line-clamp-4 flex-1">{pick(lang, featured.description, featured.descriptionEn)}</p>
                      <span className="font-semibold text-brand-deep">{t.viewDetail} →</span>
                    </div>
                  </Link>
                );
              })()}

              {restActivities.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restActivities.map((a) => {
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
            </div>
          )}
        </section>

        {/* เอกสาร */}
        <section aria-labelledby="dept-documents-title">
          <div id="dept-documents-title" className="sr-only">{t.deptDocuments}</div>
          {heading("dept-documents", "📄", t.deptDocuments, docs.length)}
          {docs.length === 0 ? (
            empty("📄", t.deptDocumentsNone)
          ) : (
            <DocumentsList
              docs={docs}
              lang={lang}
              labels={{ all: t.documentsAll, notFound: t.documentsNotFound, category: t.documentsCategory, download: t.download }}
            />
          )}
        </section>

        {/* ระบบออนไลน์ */}
        <section aria-labelledby="dept-systems-title">
          <div id="dept-systems-title" className="sr-only">{t.deptSystems}</div>
          {heading("dept-systems", "💻", t.deptSystems, d.deptSystems.length)}
          {d.deptSystems.length === 0 ? (
            empty("💻", t.deptSystemsNone)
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
                    className="sp-card p-5 flex flex-col items-center text-center gap-3 group hover:-translate-y-1 transition-transform"
                  >
                    {icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={icon} alt="" className="w-14 h-14 object-contain" />
                    ) : (
                      <span aria-hidden className="w-14 h-14 rounded-2xl sp-gradient text-white grid place-items-center text-2xl">⚙</span>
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

        {/* ฝ่ายอื่น ๆ */}
        {others.length > 0 && (
          <section aria-labelledby="dept-others" className="pt-10 border-t border-line">
            <h2 id="dept-others" className="text-lg sm:text-xl font-bold text-ink mb-5">
              🏛 {t.deptOthers}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {others.map((o) => {
                const on = lang === "en" ? deptNameEn(o.positionEn) ?? deptName(o.position) : deptName(o.position);
                const hn = pick(lang, o.name, o.nameEn);
                return (
                  <Link
                    key={o.id}
                    href={`/departments/${o.id}`}
                    className="sp-card p-4 flex items-center gap-4 group hover:-translate-y-0.5 transition-transform"
                  >
                    <Avatar src={o.photoUrl} name={hn} className="w-14 h-14 shrink-0 text-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-slate-800 group-hover:text-brand-deep transition-colors truncate">{on}</span>
                      <span className="block text-xs text-slate-500 truncate">{hn}</span>
                    </span>
                    <span aria-hidden className="text-slate-300 group-hover:text-brand-deep transition-colors">→</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </main>
  );
}
