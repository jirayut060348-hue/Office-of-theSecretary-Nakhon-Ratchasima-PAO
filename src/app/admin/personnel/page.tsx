import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { deletePersonnel } from "./actions";

export const dynamic = "force-dynamic";

async function getPersonnel() {
  try {
    return await prisma.personnel.findMany({
      orderBy: [{ department: "asc" }, { sortOrder: "asc" }],
    });
  } catch {
    return [];
  }
}

export default async function PersonnelListPage() {
  const list = await getPersonnel();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">ทำเนียบบุคลากร</h1>
        <Link href="/admin/personnel/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มบุคลากร
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-[#fdf6ec] text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium">ชื่อ-สกุล</th>
              <th className="px-4 py-3 font-medium">ตำแหน่ง</th>
              <th className="px-4 py-3 font-medium">ฝ่าย</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f6e8d4]">
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">ยังไม่มีบุคลากร</td>
              </tr>
            )}
            {list.map((p) => (
              <tr key={p.id} className="hover:bg-[#fffaf4]">
                <td className="px-4 py-3 text-slate-500">{p.sortOrder}</td>
                <td className="px-4 py-3 text-slate-800">
                  {p.name}
                  {p.isLead && <span className="ml-2 text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">หัวหน้า</span>}
                </td>
                <td className="px-4 py-3 text-slate-600">{p.position}</td>
                <td className="px-4 py-3 text-slate-600">{p.department}</td>
                <td className="px-4 py-3">
                  <span className={p.isActive ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs" : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {p.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/personnel/${p.id}`} className="text-[#b4560c] hover:underline">แก้ไข</Link>
                  <DeleteButton action={deletePersonnel} id={p.id} label={p.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
