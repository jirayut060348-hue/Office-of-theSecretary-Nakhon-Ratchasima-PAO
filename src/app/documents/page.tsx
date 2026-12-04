import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import { pick, type Lang } from "@/lib/i18n";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DocumentsList, { Doc } from "@/components/DocumentsList";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name, t } = await getLayoutData();
  return { title: `${t.documents} | ${name}`, description: t.documentsDesc };
}

async function getDocuments(lang: Lang): Promise<Doc[]> {
  try {
    const rows = await prisma.document.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    });
    return rows.map((d) => ({
      id: d.id,
      title: pick(lang, d.title, d.titleEn),
      category: d.category,
      fileUrl: d.fileUrl,
      fileType: d.fileType,
      fileSize: d.fileSize,
      publishedAt: d.publishedAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export default async function DocumentsPage() {
  const { lang, t } = await getLayoutData();
  const docs = await getDocuments(lang);

  return (
    <main>
      <Navbar />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">{t.documents}</h1>
          <p className="mt-2 text-sm text-white/80">{t.documentsDesc}</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {docs.length === 0 ? (
          <p className="text-center text-slate-400 py-10">{t.documentsNone}</p>
        ) : (
          <DocumentsList
            docs={docs}
            lang={lang}
            labels={{ all: t.documentsAll, notFound: t.documentsNotFound, category: t.documentsCategory, download: t.download }}
          />
        )}
      </div>

      <Footer />
    </main>
  );
}
