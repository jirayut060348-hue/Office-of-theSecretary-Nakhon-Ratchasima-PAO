import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Section from "@/components/Section";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import SystemCard from "@/components/SystemCard";
import CardCarousel from "@/components/CardCarousel";
import StatsBar from "@/components/StatsBar";
import { parseStats } from "@/lib/siteSettings";
import { getLayoutData } from "@/lib/site";
import { pick } from "@/lib/i18n";
import { ContentCard, CardGrid, EmptyState } from "@/components/Cards";

export const dynamic = "force-dynamic";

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

      <Section id="systems" title={t.systems}>
        {d.systems.length ? (
          <CardCarousel label={t.systems} lang={lang}>
            {d.systems.map((sys) => (
              <SystemCard key={sys.id} name={pick(lang, sys.name, sys.nameEn)} imageUrl={sys.iconUrl} systemUrl={sys.systemUrl} size={sys.cardSize} />
            ))}
          </CardCarousel>
        ) : (
          <EmptyState text={t.systemsNone} />
        )}
      </Section>

      <Section id="agencies" title={t.agencies} alt>
        {d.agencies.length ? (
          <CardCarousel label={t.agencies} lang={lang}>
            {d.agencies.map((ag) => (
              <SystemCard
                key={ag.id}
                name={pick(lang, ag.name, ag.nameEn)}
                imageUrl={ag.imageUrl}
                systemUrl={ag.websiteUrl}
                size={ag.cardSize}
                fit={ag.imageFit}
              />
            ))}
          </CardCarousel>
        ) : (
          <EmptyState text={t.agenciesNone} />
        )}
      </Section>
      <Contact setting={contact} t={t} />
      <Footer />
    </main>
  );
}
