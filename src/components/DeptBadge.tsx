import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { deptName, deptNameEn } from "@/lib/departments";

export type DeptInfo = { id: string; position: string; positionEn: string | null; isActive: boolean } | null;

/** select ที่ใช้คู่กับ <DeptBadge> — ใส่ใน include ของ prisma */
export const deptBadgeSelect = { select: { id: true, position: true, positionEn: true, isActive: true } } as const;

/**
 * ป้ายบอกว่า "ฝ่ายไหนเป็นผู้ลง" ข่าว/กิจกรรม
 * - size="md": หน้ารายละเอียด (กดไปหน้าฝ่ายได้)
 * - size="sm": บนการ์ดในหน้ารายการ (เป็นข้อความเฉย ๆ เพราะการ์ดทั้งใบเป็นลิงก์อยู่แล้ว)
 */
export default function DeptBadge({
  dept,
  lang,
  label,
  size = "md",
}: {
  dept: DeptInfo;
  lang: Lang;
  label: string;
  size?: "sm" | "md";
}) {
  if (!dept) return null;
  const name = lang === "en" ? deptNameEn(dept.positionEn) ?? deptName(dept.position) : deptName(dept.position);

  if (size === "sm") {
    return (
      <span className="inline-flex max-w-full items-center gap-1 self-start rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
        <span aria-hidden>🏢</span>
        <span className="truncate">{name}</span>
      </span>
    );
  }

  const inner = (
    <>
      <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full sp-gradient text-sm text-white">🏢</span>
      <span>
        <span className="text-slate-500">{label} </span>
        <span className="font-semibold text-slate-800">{name}</span>
      </span>
    </>
  );
  const cls = "inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-4 text-sm shadow-sm";

  return dept.isActive ? (
    <Link href={`/departments/${dept.id}`} className={`${cls} transition-colors hover:border-brand hover:text-brand-deep`}>
      {inner}
      <span aria-hidden className="text-slate-400">→</span>
    </Link>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
