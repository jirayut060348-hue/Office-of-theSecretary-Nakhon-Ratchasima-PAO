import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { deleteEService } from "./actions";

export const dynamic = "force-dynamic";

async function getServices() {
  try {
    return await prisma.eService.findMany({ orderBy: { sortOrder: "asc" } });
  } catch {
    return [];
  }
}

export default async function EServiceListPage() {
  const services = await getServices();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">E-Service บริการออนไลน์</h1>
        <Link href="/admin/eservice/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มบริการ
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-[#fdf6ec] text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium w-14">ไอคอน</th>
              <th className="px-4 py-3 font-medium">ชื่อบริการ</th>
              <th className="px-4 py-3 font-medium">URL</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f6e8d4]">
            {services.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">ยังไม่มีบริการ</td>
              </tr>
            )}
            {services.map((s) => (
              <tr key={s.id} className="hover:bg-[#fffaf4]">
                <td className="px-4 py-3 text-slate-500">{s.sortOrder}</td>
                <td className="px-4 py-3 text-xl">{s.icon}</td>
                <td className="px-4 py-3 text-slate-800">{s.title}</td>
                <td className="px-4 py-3 text-[#b4560c] truncate max-w-xs">{s.serviceUrl}</td>
                <td className="px-4 py-3">
                  <span className={s.isActive ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs" : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {s.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/eservice/${s.id}`} className="text-[#b4560c] hover:underline">แก้ไข</Link>
                  <DeleteButton action={deleteEService} id={s.id} label={s.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
