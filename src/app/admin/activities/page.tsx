import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { deleteActivity } from "./actions";

export const dynamic = "force-dynamic";

async function getActivities() {
  try {
    return await prisma.activity.findMany({ orderBy: { eventDate: "desc" } });
  } catch {
    return [];
  }
}

export default async function ActivityListPage() {
  const activities = await getActivities();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">กิจกรรม</h1>
        <Link href="/admin/activities/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มกิจกรรม
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-[#fdf6ec] text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">หัวข้อ</th>
              <th className="px-4 py-3 font-medium w-28">สถานะ</th>
              <th className="px-4 py-3 font-medium w-40">วันที่</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f6e8d4]">
            {activities.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">ยังไม่มีกิจกรรม</td>
              </tr>
            )}
            {activities.map((a) => (
              <tr key={a.id} className="hover:bg-[#fffaf4]">
                <td className="px-4 py-3 text-slate-800">{a.title}</td>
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
                  <Link href={`/admin/activities/${a.id}`} className="text-[#b4560c] hover:underline">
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
