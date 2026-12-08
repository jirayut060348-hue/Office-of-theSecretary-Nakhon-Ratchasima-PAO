import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/authz";
import { deletePersonnel } from "./actions";

export const dynamic = "force-dynamic";

async function getPersonnel() {
  try {
    return await prisma.personnel.findMany({
      orderBy: [{ department: "asc" }, { sortOrder: "asc" }],
      include: { _count: { select: { structureMembers: true } } },
    });
  } catch {
    return [];
  }
}

export default async function PersonnelListPage() {
  const [list, user] = await Promise.all([getPersonnel(), getCurrentUser()]);
  const canDelete = isAdmin(user); // สมาชิก: แก้ไขได้อย่างเดียว · ลบ/จัดการผังโครงสร้าง = ADMIN

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">ทำเนียบบุคลากร</h1>
        <Link href="/admin/personnel/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มบุคลากร
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-line shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-cream text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-16">ลำดับ</th>
              <th className="px-4 py-3 font-medium">ชื่อ-สกุล</th>
              <th className="px-4 py-3 font-medium">ตำแหน่ง</th>
              <th className="px-4 py-3 font-medium">ฝ่าย</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-48 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-deep">
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">ยังไม่มีบุคลากร</td>
              </tr>
            )}
            {list.map((p) => (
              <tr key={p.id} className="hover:bg-cream-light">
                <td className="px-4 py-3 text-slate-500">{p.sortOrder}</td>
                <td className="px-4 py-3 text-slate-800">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/personnel/${p.id}`}
                      title={p.photoUrl ? "เปลี่ยนรูป" : "เพิ่มรูป"}
                      className="w-10 h-10 shrink-0 rounded-full overflow-hidden bg-cream-deep border border-line grid place-items-center text-slate-400 hover:ring-2 hover:ring-brand"
                    >
                      {p.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.photoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span aria-hidden>👤</span>
                      )}
                    </Link>
                    <span>
                      {p.name}
                      {p.isLead && <span className="ml-2 text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">หัวหน้า</span>}
                      {!p.photoUrl && <span className="block text-xs text-slate-400">ยังไม่มีรูป</span>}
                      {p._count.structureMembers > 0 ? (
                        <span className="block text-xs text-brand-deep">🗂 ผังโครงสร้าง {p._count.structureMembers} คน</span>
                      ) : (
                        p.structureImageUrl && <span className="block text-xs text-amber-700">🗂 ผังแบบรูปภาพ (เดิม)</span>
                      )}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.position}</td>
                <td className="px-4 py-3 text-slate-600">{p.department}</td>
                <td className="px-4 py-3">
                  <span className={p.isActive ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs" : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {p.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/personnel/${p.id}`} className="text-brand-deep hover:underline">แก้ไข</Link>
                  {canDelete && (
                    <Link href={`/admin/personnel/${p.id}/structure`} className="text-brand-deep hover:underline">โครงสร้าง</Link>
                  )}
                  {canDelete && <DeleteButton action={deletePersonnel} id={p.id} label={p.name} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
