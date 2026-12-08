import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { pick } from "@/lib/i18n";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const getPerson = cache(async (id: string) => {
  try {
    return await prisma.personnel.findFirst({
      where: { id, isActive: true },
      include: { structureMembers: { orderBy: [{ level: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }] } },
    });
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { lang, t, name } = await getLayoutData();
  const p = await getPerson(id);
  if (!p) return { title: `${t.personnel} | ${name}` };
  const title = pick(lang, p.structureTitle, p.structureTitleEn) || pick(lang, p.name, p.nameEn);
  return { title: `${title} | ${name}` };
}

type ChartPerson = { id: string; name: string; position: string | null; photoUrl: string | null };

/** การ์ดคนในผัง: รูปแนวตั้ง + ชื่อ + ตำแหน่ง */
function ChartCard({ m, big }: { m: ChartPerson; big?: boolean }) {
  return (
    <div className={`flex flex-col items-center text-center ${big ? "w-44 sm:w-52" : "w-36 sm:w-40"}`}>
      <span className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-cream-deep border-4 border-white shadow-md grid place-items-center text-5xl text-brand">
        {m.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
        ) : (
          <span aria-hidden>👤</span>
        )}
      </span>
      <span className="mt-2 w-full rounded-lg bg-white border border-line px-2 py-1.5 shadow-sm">
        <span className={`block font-semibold text-ink leading-snug ${big ? "text-base" : "text-sm"}`}>{m.name}</span>
        {m.position && <span className="block text-xs text-slate-500 leading-snug mt-0.5">{m.position}</span>}
      </span>
    </div>
  );
}

/**
 * หน้าโปรไฟล์บุคลากร
 * - มีรายชื่อในผังโครงสร้าง → หัวข้อใหญ่ + ผังเป็นชั้น ๆ (ชั้น 1 บนสุด)
 * - ยังไม่มีรายชื่อแต่มีรูปผังแบบเดิม → แสดงรูปผัง
 * - ไม่มีทั้งสองอย่าง → รูปบุคลากรขนาดใหญ่ + ชื่อ/ตำแหน่ง/ฝ่าย
 */
export default async function PersonProfilePage({ params }: Props) {
  const { id } = await params;
  const [{ lang, t }, p] = await Promise.all([getLayoutData(), getPerson(id)]);
  if (!p) notFound();

  const name = pick(lang, p.name, p.nameEn);
  const position = pick(lang, p.position, p.positionEn);
  const photo = safeHref(p.photoUrl);
  const chart = safeHref(p.structureImageUrl);
  const chartTitle = pick(lang, p.structureTitle, p.structureTitleEn) || t.orgStructure;

  // จัดผัง (รายชื่อเรียงตาม level, sortOrder มาจาก DB แล้ว)
  // - ไม่ระบุงาน → แถวบนเป็นชั้น ๆ ตาม level (หัวหน้า)
  // - ระบุงาน → คอลัมน์ละงาน มีหัวข้อชื่องาน คนในงานเรียงลงมา
  const tiers: { level: number; people: ChartPerson[] }[] = [];
  const sections: { key: string; title: string; people: ChartPerson[] }[] = [];
  for (const m of p.structureMembers) {
    const person: ChartPerson = {
      id: m.id,
      name: pick(lang, m.name, m.nameEn),
      position: pick(lang, m.position, m.positionEn) || null,
      photoUrl: safeHref(m.photoUrl) ?? null,
    };
    if (m.section) {
      let s = sections.find((x) => x.key === m.section);
      if (!s) { s = { key: m.section, title: pick(lang, m.section, m.sectionEn), people: [] }; sections.push(s); }
      s.people.push(person);
    } else {
      let tier = tiers.find((x) => x.level === m.level);
      if (!tier) { tier = { level: m.level, people: [] }; tiers.push(tier); }
      tier.people.push(person);
    }
  }
  const hasChart = tiers.length > 0 || sections.length > 0;

  return (
    <main>
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <Link href="/personnel" className="text-sm text-brand-deep hover:underline">← {t.orgBack}</Link>

        {hasChart ? (
          <>
            <h1 className="mt-4 text-center text-2xl sm:text-4xl font-bold text-ink">{chartTitle}</h1>
            <div className="mt-8 bg-white/60 rounded-2xl border border-line p-4 sm:p-8">
              {tiers.map((tier, i) => (
                <div key={tier.level}>
                  {/* เส้นเชื่อมระหว่างชั้น */}
                  {i > 0 && <div aria-hidden className="mx-auto w-0.5 h-8 bg-slate-300" />}
                  <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                    {tier.people.map((m) => (
                      <ChartCard key={m.id} m={m} big={i === 0} />
                    ))}
                  </div>
                </div>
              ))}

              {sections.length > 0 && (
                <>
                  {tiers.length > 0 && <div aria-hidden className="mx-auto w-0.5 h-8 bg-slate-300" />}
                  {/* งานละแถว (แนวนอน): หัวข้องาน แล้วรายชื่อเรียงซ้าย → ขวา */}
                  <div className={`space-y-6 ${tiers.length > 0 ? "pt-6 border-t-2 border-slate-300" : ""}`}>
                    {sections.map((s) => (
                      <section key={s.key} className="rounded-2xl bg-cream-light border border-line p-4 sm:p-6">
                        <h2 className="mx-auto w-fit max-w-full sp-gradient text-white text-center font-semibold rounded-lg px-6 py-2 text-sm sm:text-base">
                          {s.title}
                        </h2>
                        <div className="mt-4 flex flex-wrap items-start justify-center gap-4 sm:gap-6">
                          {s.people.map((m) => (
                            <ChartCard key={m.id} m={m} />
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        ) : chart ? (
          <>
            <h1 className="mt-4 text-center text-2xl sm:text-4xl font-bold text-ink">{chartTitle}</h1>
            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-line p-3 sm:p-6">
              <a href={chart} target="_blank" rel="noopener noreferrer" title={t.orgZoom} className="block cursor-zoom-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={chart} alt={chartTitle} className="block w-full h-auto mx-auto rounded-lg" />
              </a>
            </div>
            <p className="mt-2 text-center text-xs text-slate-400">{t.orgZoom}</p>
          </>
        ) : (
          <div className="mt-6 max-w-md mx-auto sp-card p-8 flex flex-col items-center text-center gap-3">
            <span className="w-48 h-48 rounded-full bg-cream-deep border-4 border-brand-soft grid place-items-center overflow-hidden text-7xl text-brand">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt={name} className="w-full h-full object-cover" />
              ) : (
                <span aria-hidden>👤</span>
              )}
            </span>
            <h1 className="text-2xl font-bold text-ink">{name}</h1>
            <p className="text-slate-600">{position}</p>
            <p className="text-sm text-slate-400">{p.department}</p>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
