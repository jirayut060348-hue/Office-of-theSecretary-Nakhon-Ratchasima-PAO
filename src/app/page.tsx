import { prisma } from "@/lib/prisma";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Section from "@/components/Section";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import StatsBar from "@/components/StatsBar";
import { parseStats } from "@/lib/siteSettings";
import { ContentCard, CardGrid, EmptyState } from "@/components/Cards";

// ดึงข้อมูลสดจาก DB ทุกครั้ง (เว็บหน่วยงานอัปเดตข่าวบ่อย)
export const dynamic = "force-dynamic";

// ค่า fallback เผื่อฐานข้อมูลยังไม่พร้อม (ยังไม่ migrate/seed) — หน้าจะยังเปิดได้
const FALLBACK = {
  setting: {
    siteName: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
    siteNameEn: "Office of the Secretary, Nakhon Ratchasima PAO",
    address: "อำเภอเมือง จังหวัดนครราชสีมา",
    phone: "044-000-000",
    email: null,
    facebookUrl: null,
    mapEmbedUrl: null,
  },
  menus: [] as { id: string; label: string; url: string }[],
};

async function getData() {
  try {
    const [setting, menus, news, activities, systems, agencies] = await Promise.all([
      prisma.siteSetting.findFirst(),
      prisma.menuItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.news.findMany({ where: { isActive: true }, orderBy: { publishedAt: "desc" }, take: 6 }),
      prisma.activity.findMany({
        where: { isActive: true },
        orderBy: [{ eventDate: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
        take: 6,
      }),
      prisma.onlineSystem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.agency.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);
    return {
      ok: true as const,
      setting: setting ?? FALLBACK.setting,
      menus,
      news,
      activities,
      systems,
      agencies,
    };
  } catch {
    // DB ยังไม่พร้อม — คืนค่า fallback เพื่อให้หน้าแสดงได้
    return {
      ok: false as const,
      setting: FALLBACK.setting,
      menus: FALLBACK.menus,
      news: [],
      activities: [],
      systems: [],
      agencies: [],
    };
  }
}

export default async function Home() {
  const d = await getData();

  return (
    <main>
      <Navbar siteName={d.setting.siteName} menus={d.menus} />
      <Hero siteName={d.setting.siteName} siteNameEn={d.setting.siteNameEn} description={"description" in d.setting ? d.setting.description : null} />
      <StatsBar stats={parseStats("stats" in d.setting ? d.setting.stats : null)} />

      {!d.ok && (
        <div className="bg-amber-50 border-y border-amber-200 text-amber-800 text-sm text-center py-2 px-4">
          ยังเชื่อมต่อฐานข้อมูลไม่ได้ — กำลังแสดงข้อมูลตัวอย่าง (รัน <code>prisma migrate</code> และ <code>seed</code> ก่อน)
        </div>
      )}

      {/* ข่าวประชาสัมพันธ์ */}
      <Section id="news" title="ข่าวประชาสัมพันธ์ล่าสุด" moreHref="/news" moreLabel="ดูข่าวทั้งหมด">
        {d.news.length ? (
          <CardGrid>
            {d.news.map((n) => (
              <ContentCard
                key={n.id}
                item={{
                  id: n.id,
                  title: n.title,
                  content: n.content,
                  imageUrl: n.imageUrl,
                  date: n.publishedAt,
                  href: `/news/${n.id}`,
                }}
              />
            ))}
          </CardGrid>
        ) : (
          <EmptyState text="ยังไม่มีข่าวประชาสัมพันธ์" />
        )}
      </Section>

      {/* กิจกรรม */}
      <Section id="activities" title="กิจกรรมล่าสุด" alt moreHref="/activities" moreLabel="ดูกิจกรรมทั้งหมด">
        {d.activities.length ? (
          <CardGrid>
            {d.activities.map((a) => (
              <ContentCard
                key={a.id}
                item={{
                  id: a.id,
                  title: a.title,
                  content: a.description,
                  imageUrl: a.imageUrl,
                  date: a.eventDate,
                  location: a.location,
                  href: `/activities/${a.id}`,
                }}
              />
            ))}
          </CardGrid>
        ) : (
          <EmptyState text="ยังไม่มีกิจกรรม" />
        )}
      </Section>

      {/* ระบบสารสนเทศ Online + หน่วยงานที่เกี่ยวข้อง */}
      <Section id="systems" title="ระบบสารสนเทศ Online">
        {d.systems.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {d.systems.map((s) => {
              const icon = safeHref(s.iconUrl);
              return (
                <a
                  key={s.id}
                  href={safeHref(s.systemUrl)}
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
                  <span className="text-sm font-medium text-slate-700 group-hover:text-[#b4560c] transition-colors">
                    {s.name} <span aria-hidden className="text-slate-400">↗</span>
                  </span>
                </a>
              );
            })}
          </div>
        ) : (
          <EmptyState text="ยังไม่มีระบบออนไลน์" />
        )}
      </Section>

      <Section id="agencies" title="หน่วยงานที่เกี่ยวข้อง" alt>
        {d.agencies.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {d.agencies.map((ag) => {
              const logo = safeHref(ag.imageUrl);
              return (
                <a
                  key={ag.id}
                  href={safeHref(ag.websiteUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#ecdcc6] bg-[#fdf6ec] p-4 hover:border-[#e06c12] hover:shadow-md transition group"
                >
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" className="w-11 h-11 object-contain shrink-0 rounded bg-white" />
                  ) : (
                    <span aria-hidden className="w-11 h-11 shrink-0 rounded-lg bg-white border border-[#ecdcc6] grid place-items-center text-lg">🏛</span>
                  )}
                  <span className="text-sm font-medium text-slate-700 leading-snug flex-1 group-hover:text-[#b4560c] transition-colors">{ag.name}</span>
                  <span aria-hidden className="text-slate-400 group-hover:text-[#e06c12]">↗</span>
                </a>
              );
            })}
          </div>
        ) : (
          <EmptyState text="ยังไม่มีหน่วยงานที่เกี่ยวข้อง" />
        )}
      </Section>
      <Contact setting={d.setting} />
      <Footer siteName={d.setting.siteName} />
    </main>
  );
}
