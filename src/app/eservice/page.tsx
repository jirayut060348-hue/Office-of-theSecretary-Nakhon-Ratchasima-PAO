import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { safeHref } from "@/lib/url";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

async function getServices() {
  try {
    return await prisma.eService.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
}

export default async function EServicePage() {
  const [{ setting, menus }, services] = await Promise.all([getLayoutData(), getServices()]);

  return (
    <main>
      <Navbar siteName={setting.siteName} menus={menus} />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">E-Service บริการออนไลน์</h1>
          <p className="mt-2 text-sm text-white/80">
            ยื่นคำร้อง แจ้งเรื่อง และใช้บริการของหน่วยงานผ่านระบบออนไลน์
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {services.length === 0 ? (
          <p className="text-center text-slate-400 py-10">ยังไม่มีบริการออนไลน์</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <div key={s.id} className="sp-card p-6 flex flex-col gap-2.5">
                <div className="w-[52px] h-[52px] rounded-xl grid place-items-center text-2xl text-white sp-gradient">
                  {s.icon}
                </div>
                <h3 className="font-semibold text-slate-800">{s.title}</h3>
                <p className="text-sm text-slate-500 flex-1">{s.description}</p>
                <a
                  href={safeHref(s.serviceUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start mt-1 bg-[#e06c12] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#b4560c] transition-colors"
                >
                  เข้าใช้บริการ →
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer siteName={setting.siteName} />
    </main>
  );
}
