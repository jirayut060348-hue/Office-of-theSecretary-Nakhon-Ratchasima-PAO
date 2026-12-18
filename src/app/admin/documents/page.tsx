import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import DeptScopeNote from "@/components/admin/DeptScopeNote";
import { prisma } from "@/lib/prisma";
import { deptWhere, requireDeptScopePage } from "@/lib/authz";
import { deptName } from "@/lib/departments";
import { deleteDocument } from "./actions";

export const dynamic = "force-dynamic";

export default async function DocumentListPage() {
  const scope = await requireDeptScopePage("documents");
  const docs = await prisma.document
    .findMany({
      where: deptWhere(scope),
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      include: { department: { select: { position: true } } },
    })
    .catch(() => []);
  const showDept = !scope.deptId;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">เอกสารดาวน์โหลด</h1>
        <Link href="/admin/documents/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มเอกสาร
        </Link>
      </div>
      <DeptScopeNote scope={scope} />

      <div className="bg-white rounded-xl border border-line shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-cream text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium">ชื่อเอกสาร</th>
              <th className="px-4 py-3 font-medium w-32">หมวด</th>
              {showDept && <th className="px-4 py-3 font-medium w-44">ฝ่าย</th>}
              <th className="px-4 py-3 font-medium w-20">ไฟล์</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-deep">
            {docs.length === 0 && (
              <tr>
                <td colSpan={showDept ? 7 : 6} className="px-4 py-8 text-center text-slate-400">ยังไม่มีเอกสาร</td>
              </tr>
            )}
            {docs.map((d) => (
              <tr key={d.id} className="hover:bg-cream-light">
                <td className="px-4 py-3 text-slate-500">{d.sortOrder}</td>
                <td className="px-4 py-3 text-slate-800">{d.title}</td>
                <td className="px-4 py-3 text-slate-600">{d.category}</td>
                {showDept && (
                  <td className="px-4 py-3 text-slate-500 text-xs">{d.department ? deptName(d.department.position) : "—"}</td>
                )}
                <td className="px-4 py-3 text-slate-500">{d.fileType}</td>
                <td className="px-4 py-3">
                  <span className={d.isActive ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs" : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {d.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/documents/${d.id}`} className="text-brand-deep hover:underline">แก้ไข</Link>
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
