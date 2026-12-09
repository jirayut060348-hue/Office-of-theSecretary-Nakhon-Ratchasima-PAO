import { prisma } from "@/lib/prisma";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Section from "@/components/Section";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import StatsBar from "@/components/StatsBar";
import { parseStats } from "@/lib/siteSettings";
import { getLayoutData } from "@/lib/site";
import { pick } from "@/lib/i18n";
import { ContentCard, CardGrid, EmptyState } from "@/components/Cards";

// ดึงข้อมูลสดจาก DB ทุกครั้ง (เว็บหน่วยงานอัปเดตข่าวบ่อย)
export const dynamic = "force-dynamic";

// ค่า fallback เผื่อฐานข้อมูลยังไม่พร้อม (ยังไม่ migrate/seed) — หน้าจะยังเปิดได้
const FALLBACK_CONTACT = {
  address: "อำเภอเมือง จังหวัดนครราชสีมา",
  phone: "044-000-000",
};

async function getData() {
  try {
    const [news, activities, systems, agencies] = await Promise.all([
      prisma.news.findMany({ where: { isActive: true }, orderBy: { publishedAt: "desc" }, take: 6 }),
      prisma.activity.findMany({
        where: { isActive: true },
        orderBy: [{ eventDate: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
        take: 6,
      }),
      prisma.onlineSystem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.agency.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);
    return { ok: true as const, news, activities, systems, agencies };
  } catch {
    // DB ยังไม่พร้อม — คืนค่า fallback เพื่อให้หน้าแสดงได้
    return { ok: false as const, news: [], activities: [], systems: [], agencies: [] };
  }
}

export default async function Home() {
  const [d, { setting: s, name, logo, lang, t }] = await Promise.all([getData(), getLayoutData()]);

  const contact = {
    siteName: name,
    address: s ? pick(lang, s.address, s.addressEn) : FALLBACK_CONTACT.address,
    phone: s ? s.phone : FALLBACK_CONTACT.phone,
    email: s?.email,
    facebookUrl: s?.facebookUrl,
    mapEmbedUrl: s?.mapEmbedUrl,
    officeHours: pick(lang, s?.officeHours, s?.officeHoursEn),
  };

  return (
    <main>
      <Navbar />
      <Hero />
      <StatsBar stats={parseStats(s?.stats)} label={t.stats} />

      {!d.ok && (
        <div className="bg-amber-50 border-y border-amber-200 text-amber-800 text-sm text-center py-2 px-4">
          {t.dbOffline} (<code>prisma migrate</code> + <code>seed</code>)
        </div>
      )}

      {/* ข่าวประชาสัมพันธ์ */}
      <Section id="news" title={t.newsLatest} moreHref="/news" moreLabel={t.newsAll}>
        {d.news.length ? (
          <CardGrid>
            {d.news.map((n) => (
              <ContentCard
                key={n.id}
                lang={lang}
                readMore={t.readMore}
                logo={logo}
                item={{
                  id: n.id,
                  title: pick(lang, n.title, n.titleEn),
                  content: pick(lang, n.content, n.contentEn),
                  imageUrl: n.imageUrl,
                  date: n.publishedAt,
                  href: `/news/${n.id}`,
                }}
              />
            ))}
          </CardGrid>
        ) : (
          <EmptyState text={t.newsNone} />
        )}
      </Section>

      {/* กิจกรรม */}
      <Section id="activities" title={t.activitiesLatest} alt moreHref="/activities" moreLabel={t.activitiesAll}>
        {d.activities.length ? (
          <CardGrid>
            {d.activities.map((a) => (
              <ContentCard
                key={a.id}
                lang={lang}
                readMore={t.readMore}
                logo={logo}
                item={{
                  id: a.id,
                  title: pick(lang, a.title, a.titleEn),
                  content: pick(lang, a.description, a.descriptionEn),
                  imageUrl: a.imageUrl,
                  date: a.eventDate,
                  location: a.location,
                  href: `/activities/${a.id}`,
                }}
              />
            ))}
          </CardGrid>
        ) : (
          <EmptyState text={t.activitiesNone} />
        )}
      </Section>

      {/* ระบบสารสนเทศ Online + หน่วยงานที่เกี่ยวข้อง */}
      <Section id="systems" title={t.systems}>
        {d.systems.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {d.systems.map((sys) => {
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
        ) : (
          <EmptyState text={t.systemsNone} />
        )}
      </Section>

      <Section id="agencies" title={t.agencies} alt>
        {d.agencies.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {d.agencies.map((ag) => {
              const agLogo = safeHref(ag.imageUrl);
              return (
                <a
                  key={ag.id}
                  href={safeHref(ag.websiteUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sp-reveal flex items-center gap-3 rounded-xl border border-line bg-cream p-4 hover:border-brand hover:shadow-md hover:-translate-y-1 transition duration-300 group"
                >
                  {agLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={agLogo} alt="" className="w-11 h-11 object-contain shrink-0 rounded bg-white" />
                  ) : (
                    <span aria-hidden className="w-11 h-11 shrink-0 rounded-lg bg-white border border-line grid place-items-center text-lg">🏛</span>
                  )}
                  <span className="text-sm font-medium text-slate-700 leading-snug flex-1 group-hover:text-brand-deep transition-colors">{pick(lang, ag.name, ag.nameEn)}</span>
                  <span aria-hidden className="text-slate-400 group-hover:text-brand">↗</span>
                </a>
              );
            })}
          </div>
        ) : (
          <EmptyState text={t.agenciesNone} />
        )}
      </Section>
      <Contact setting={contact} t={t} />
      <Footer />
    </main>
  );
}
