import Link from "next/link";
import { getLayoutData } from "@/lib/site";
import { formatDate } from "@/lib/i18n";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** หน้าแสดงนโยบาย (ความเป็นส่วนตัว / เงื่อนไขการใช้งาน) — เนื้อหาแก้ได้จากหลังบ้าน */
export default async function PolicyPage({
  title,
  body,
  fallback,
}: {
  title: string;
  body: string | null | undefined;
  fallback: string;
}) {
  const { setting: s, lang, t } = await getLayoutData();
  const text = body?.trim() || fallback;

  return (
    <main>
      <Navbar />

      <section className="sp-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 py-10 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex gap-1" aria-label="breadcrumb">
          <Link href="/" className="hover:text-brand-deep">{t.home}</Link>
          <span>/</span>
          <span className="text-slate-500">{title}</span>
        </nav>
        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {text}
        </div>
        {s?.updatedAt && (
          <p className="text-xs text-slate-400 mt-4">{t.updatedAt} {formatDate(s.updatedAt, lang)}</p>
        )}
      </article>

      <Footer />
    </main>
  );
}
