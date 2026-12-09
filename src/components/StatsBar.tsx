import type { Stat } from "@/lib/siteSettings";
import CountUp from "./CountUp";

/** แถบตัวเลขสถิติใต้ส่วนหัวหน้าแรก (แก้ได้จากหลังบ้าน → ตั้งค่าเว็บ) */
export default function StatsBar({ stats, label = "ข้อมูลสถิติ" }: { stats: Stat[]; label?: string }) {
  if (!stats.length) return null;
  const cols =
    stats.length >= 6 ? "lg:grid-cols-6" : stats.length === 5 ? "lg:grid-cols-5" : stats.length === 4 ? "lg:grid-cols-4" : stats.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";

  return (
    <section aria-label={label} className="max-w-6xl mx-auto px-4 mt-8">
      <dl className={`grid grid-cols-2 ${cols} gap-3 sm:gap-4`}>
        {stats.map((s, i) => (
          <div key={i} className="sp-reveal rounded-2xl bg-white border border-line px-4 py-5 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition duration-300">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <span className="block text-3xl sm:text-4xl font-bold text-brand leading-none tabular-nums">
                <CountUp value={s.value} />
              </span>
              <span aria-hidden className="block mt-2 text-sm text-slate-600">{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
