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
    return await prisma.personnel.findFirst({ where: { id, isActive: true } });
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

/**
 * หน้าโปรไฟล์บุคลากร
 * - มีรูปผังโครงสร้าง → หัวข้อใหญ่ + รูปผังเต็มความกว้าง (แบบหน้า "โครงสร้างฝ่าย")
 * - ไม่มี → รูปบุคลากรขนาดใหญ่ + ชื่อ/ตำแหน่ง/ฝ่าย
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

  return (
    <main>
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <Link href="/personnel" className="text-sm text-brand-deep hover:underline">← {t.orgBack}</Link>

        {chart ? (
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
