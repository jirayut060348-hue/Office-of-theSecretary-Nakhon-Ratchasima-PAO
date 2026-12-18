import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import DeptScopeNote from "@/components/admin/DeptScopeNote";
import { prisma } from "@/lib/prisma";
import { deptWhere, requireDeptScopePage } from "@/lib/authz";
import { deptName } from "@/lib/departments";
import { deleteActivity } from "./actions";

export const dynamic = "force-dynamic";

export default async function ActivityListPage() {
  const scope = await requireDeptScopePage("activities");
  const activities = await prisma.activity
    .findMany({
      where: deptWhere(scope),
      orderBy: { eventDate: "desc" },
      include: { department: { select: { position: true } } },
    })
    .catch(() => []);
  const showDept = !scope.deptId;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">กิจกรรม</h1>
        <Link href="/admin/activities/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มกิจกรรม
        </Link>
      </div>
      <DeptScopeNote scope={scope} />

      <div className="bg-white rounded-xl border border-line shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-cream text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">หัวข้อ</th>
              {showDept && <th className="px-4 py-3 font-medium w-48">ฝ่าย</th>}
              <th className="px-4 py-3 font-medium w-28">สถานะ</th>
              <th className="px-4 py-3 font-medium w-40">วันที่</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-deep">
            {activities.length === 0 && (
              <tr>
                <td colSpan={showDept ? 5 : 4} className="px-4 py-8 text-center text-slate-400">ยังไม่มีกิจกรรม</td>
              </tr>
            )}
            {activities.map((a) => (
              <tr key={a.id} className="hover:bg-cream-light">
                <td className="px-4 py-3 text-slate-800">{a.title}</td>
                {showDept && (
                  <td className="px-4 py-3 text-slate-500 text-xs">{a.department ? deptName(a.department.position) : "—"}</td>
                )}
                <td className="px-4 py-3">
                  <span
                    className={
                      a.isActive
                        ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs"
                        : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"
                    }
                  >
                    {a.isActive ? "เผยแพร่" : "ซ่อน"}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {a.eventDate
                    ? new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(a.eventDate)
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/activities/${a.id}`} className="text-brand-deep hover:underline">
                    แก้ไข
                  </Link>
                  <DeleteButton action={deleteActivity} id={a.id} label={a.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
