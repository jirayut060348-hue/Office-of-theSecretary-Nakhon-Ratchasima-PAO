import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { deleteAgency } from "./actions";

export const dynamic = "force-dynamic";

async function getAgencies() {
  try {
    return await prisma.agency.findMany({ orderBy: { sortOrder: "asc" } });
  } catch {
    return [];
  }
}

export default async function AgencyListPage() {
  const agencies = await getAgencies();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">หน่วยงานที่เกี่ยวข้อง</h1>
        <Link href="/admin/agencies/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มหน่วยงาน
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-[#fdf6ec] text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium">ชื่อหน่วยงาน</th>
              <th className="px-4 py-3 font-medium">เว็บไซต์</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f6e8d4]">
            {agencies.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">ยังไม่มีหน่วยงาน</td>
              </tr>
            )}
            {agencies.map((ag) => (
              <tr key={ag.id} className="hover:bg-[#fffaf4]">
                <td className="px-4 py-3 text-slate-500">{ag.sortOrder}</td>
                <td className="px-4 py-3 text-slate-800">{ag.name}</td>
                <td className="px-4 py-3 text-[#b4560c] truncate max-w-xs">{ag.websiteUrl}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      ag.isActive
                        ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs"
                        : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"
                    }
                  >
                    {ag.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/agencies/${ag.id}`} className="text-[#b4560c] hover:underline">แก้ไข</Link>
                  <DeleteButton action={deleteAgency} id={ag.id} label={ag.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
