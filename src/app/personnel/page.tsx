import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { pick, type Lang } from "@/lib/i18n";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PersonCard, { type Person } from "@/components/PersonCard";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name, t } = await getLayoutData();
  return { title: `${t.personnel} | ${name}`, description: t.personnelDesc };
}

async function getPersonnel(lang: Lang): Promise<Person[]> {
  try {
    const rows = await prisma.personnel.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }],
    });
    return rows.map((p) => ({
      id: p.id,
      name: pick(lang, p.name, p.nameEn),
      position: pick(lang, p.position, p.positionEn),
      department: p.department,
      photoUrl: safeHref(p.photoUrl) ?? null,
      isLead: p.isLead,
    }));
  } catch {
    return [];
  }
}

export default async function PersonnelPage() {
  const { lang, t } = await getLayoutData();
  const people = await getPersonnel(lang);

  const lead = people.find((p) => p.isLead);
  const rest = people.filter((p) => !p.isLead);

  // จัดกลุ่มตามฝ่าย โดยคงลำดับที่พบครั้งแรก
  const groups: { dept: string; items: Person[] }[] = [];
  for (const p of rest) {
    let g = groups.find((x) => x.dept === p.department);
    if (!g) { g = { dept: p.department, items: [] }; groups.push(g); }
    g.items.push(p);
  }

  return (
    <main>
      <Navbar />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">{t.personnel}</h1>
          <p className="mt-2 text-sm text-white/80">{t.personnelDesc}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {people.length === 0 ? (
          <p className="text-center text-slate-400 py-10">{t.personnelNone}</p>
        ) : (
          <>
            {lead && (
              <div className="mb-10">
                <PersonCard p={lead} lead />
              </div>
            )}
            {groups.map((g) => (
              <div key={g.dept} className="mb-10">
                <h2 className="text-brand-deep font-semibold text-lg mb-4 pl-3 border-l-4 border-brand">{g.dept}</h2>
                {/* จอใหญ่: ทุกคนในฝ่ายอยู่แถวเดียวกัน (สูงสุด 6 คนต่อแถว) */}
                <div
                  className="grid grid-cols-2 sm:grid-cols-3 lg:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))] gap-4"
                  style={{ "--cols": Math.min(Math.max(g.items.length, 4), 6) } as React.CSSProperties}
                >
                  {g.items.map((p) => (
                    <PersonCard key={p.id} p={p} />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <Footer />
    </main>
  );
}
