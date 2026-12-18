import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import DeptScopeNote from "@/components/admin/DeptScopeNote";
import { prisma } from "@/lib/prisma";
import { deptWhere, requireDeptScopePage } from "@/lib/authz";
import { deptName } from "@/lib/departments";
import { deleteSystem } from "./actions";

export const dynamic = "force-dynamic";

export default async function SystemListPage() {
  const scope = await requireDeptScopePage("systems");
  const systems = await prisma.onlineSystem
    .findMany({
      where: deptWhere(scope),
      orderBy: { sortOrder: "asc" },
      include: { department: { select: { position: true } } },
    })
    .catch(() => []);
  const showDept = !scope.deptId;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">ระบบออนไลน์</h1>
        <Link href="/admin/systems/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มระบบ
        </Link>
      </div>
      <DeptScopeNote scope={scope} />

      <div className="bg-white rounded-xl border border-line shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-cream text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium">ชื่อระบบ</th>
              {showDept && <th className="px-4 py-3 font-medium w-44">ฝ่าย</th>}
              <th className="px-4 py-3 font-medium">URL</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-deep">
            {systems.length === 0 && (
              <tr>
                <td colSpan={showDept ? 6 : 5} className="px-4 py-8 text-center text-slate-400">ยังไม่มีระบบ</td>
              </tr>
            )}
            {systems.map((s) => (
              <tr key={s.id} className="hover:bg-cream-light">
                <td className="px-4 py-3 text-slate-500">{s.sortOrder}</td>
                <td className="px-4 py-3 text-slate-800">{s.name}</td>
                {showDept && (
                  <td className="px-4 py-3 text-slate-500 text-xs">{s.department ? deptName(s.department.position) : "—"}</td>
                )}
                <td className="px-4 py-3 text-brand-deep truncate max-w-xs">{s.systemUrl}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      s.isActive
                        ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs"
                        : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"
                    }
                  >
                    {s.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/systems/${s.id}`} className="text-brand-deep hover:underline">แก้ไข</Link>
                  <DeleteButton action={deleteSystem} id={s.id} label={s.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
