import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { deleteDocument } from "./actions";

export const dynamic = "force-dynamic";

async function getDocuments() {
  try {
    return await prisma.document.findMany({
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    });
  } catch {
    return [];
  }
}

export default async function DocumentListPage() {
  const docs = await getDocuments();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">เอกสารดาวน์โหลด</h1>
        <Link href="/admin/documents/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มเอกสาร
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-[#fdf6ec] text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium">ชื่อเอกสาร</th>
              <th className="px-4 py-3 font-medium w-32">หมวด</th>
              <th className="px-4 py-3 font-medium w-20">ไฟล์</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f6e8d4]">
            {docs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">ยังไม่มีเอกสาร</td>
              </tr>
            )}
            {docs.map((d) => (
              <tr key={d.id} className="hover:bg-[#fffaf4]">
                <td className="px-4 py-3 text-slate-500">{d.sortOrder}</td>
                <td className="px-4 py-3 text-slate-800">{d.title}</td>
                <td className="px-4 py-3 text-slate-600">{d.category}</td>
                <td className="px-4 py-3 text-slate-500">{d.fileType}</td>
                <td className="px-4 py-3">
                  <span className={d.isActive ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs" : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {d.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/documents/${d.id}`} className="text-[#b4560c] hover:underline">แก้ไข</Link>
                  <DeleteButton action={deleteDocument} id={d.id} label={d.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
