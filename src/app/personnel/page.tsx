import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

type Person = {
  id: string;
  name: string;
  position: string;
  department: string;
  photoUrl: string | null;
  isLead: boolean;
};

async function getPersonnel(): Promise<Person[]> {
  try {
    return await prisma.personnel.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }],
    });
  } catch {
    return [];
  }
}

function PersonCard({ p, lead = false }: { p: Person; lead?: boolean }) {
  const avatar = lead ? "w-24 h-24 text-4xl" : "w-20 h-20 text-3xl";
  return (
    <div className={`sp-card items-center text-center p-5 gap-2 flex flex-col ${lead ? "max-w-xs mx-auto" : ""}`}>
      <div className={`${avatar} rounded-full bg-[#f6e8d4] border-2 border-[#f0a35a] grid place-items-center overflow-hidden text-[#e06c12]`}>
        {p.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photoUrl} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span>👤</span>
        )}
      </div>
      <div className="font-semibold text-slate-800">{p.name}</div>
      <div className="text-sm text-slate-500 leading-snug">{p.position}</div>
    </div>
  );
}

export default async function PersonnelPage() {
  const [{ setting, menus }, people] = await Promise.all([getLayoutData(), getPersonnel()]);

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
      <Navbar siteName={setting.siteName} menus={menus} />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">ทำเนียบบุคลากร</h1>
          <p className="mt-2 text-sm text-white/80">
            โครงสร้างบุคลากรสำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {people.length === 0 ? (
          <p className="text-center text-slate-400 py-10">ยังไม่มีข้อมูลบุคลากร</p>
        ) : (
          <>
            {lead && (
              <div className="mb-10">
                <PersonCard p={lead} lead />
              </div>
            )}
            {groups.map((g) => (
              <div key={g.dept} className="mb-10">
                <h2 className="text-[#b4560c] font-semibold text-lg mb-4 pl-3 border-l-4 border-[#e06c12]">
                  {g.dept}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                  {g.items.map((p) => (
                    <PersonCard key={p.id} p={p} />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <Footer siteName={setting.siteName} />
    </main>
  );
}
