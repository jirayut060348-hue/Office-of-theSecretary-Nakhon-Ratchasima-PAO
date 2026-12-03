import { prisma } from "@/lib/prisma";
import { getLayoutData } from "@/lib/site";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DocumentsList, { Doc } from "@/components/DocumentsList";

export const dynamic = "force-dynamic";

async function getDocuments(): Promise<Doc[]> {
  try {
    const rows = await prisma.document.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    });
    return rows.map((d) => ({
      id: d.id,
      title: d.title,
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
  const [{ setting, menus }, docs] = await Promise.all([getLayoutData(), getDocuments()]);

  return (
    <main>
      <Navbar siteName={setting.siteName} menus={menus} />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">เอกสารดาวน์โหลด</h1>
          <p className="mt-2 text-sm text-white/80">
            แบบฟอร์ม ประกาศ แผนงาน และเอกสารเผยแพร่ของหน่วยงาน
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {docs.length === 0 ? (
          <p className="text-center text-slate-400 py-10">ยังไม่มีเอกสาร</p>
        ) : (
          <DocumentsList docs={docs} />
        )}
      </div>

      <Footer siteName={setting.siteName} />
    </main>
  );
}
