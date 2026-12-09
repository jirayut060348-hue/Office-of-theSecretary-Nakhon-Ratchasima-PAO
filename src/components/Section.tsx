import Link from "next/link";

export default function Section({
  id,
  title,
  children,
  alt,
  moreHref,
  moreLabel = "ดูทั้งหมด",
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
  alt?: boolean;
  moreHref?: string; // ลิงก์ "ดูทั้งหมด" มุมขวาของหัวข้อ
  moreLabel?: string;
}) {
  return (
    <section id={id} className={alt ? "bg-white" : ""}>
      <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16">
        <div className="sp-reveal flex items-end justify-between gap-4 mb-8">
          <h2 className="sp-heading text-xl sm:text-2xl font-bold text-slate-800">
            {title}
          </h2>
          {moreHref && (
            <Link
              href={moreHref}
              className="shrink-0 text-sm font-semibold text-brand-deep hover:text-brand hover:underline"
            >
              {moreLabel} →
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
