import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { requireAdminPage, roleLabel } from "@/lib/authz";
import { deptName } from "@/lib/departments";
import { deleteUser } from "./actions";

export const dynamic = "force-dynamic";

function thaiDate(d: Date) {
  try {
    return new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(new Date(d));
  } catch {
    return "";
  }
}

const BADGE: Record<string, string> = {
  ADMIN: "text-amber-800 bg-amber-50",
  EDITOR: "text-slate-600 bg-slate-100",
  MEMBER: "text-sky-800 bg-sky-50",
};

export default async function UsersListPage({ searchParams }: { searchParams: Promise<{ dept?: string }> }) {
  const me = await requireAdminPage();
  const { dept } = await searchParams;

  const [users, departments] = await Promise.all([
    prisma.user.findMany({
      where: dept ? { role: "MEMBER", departmentId: dept } : {},
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      include: { department: { select: { position: true } } },
    }),
    // สรุปจำนวนสมาชิกแต่ละฝ่าย
    prisma.personnel.findMany({
      where: { isLead: false },
      orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }],
      select: { id: true, position: true, _count: { select: { deptMembers: { where: { role: "MEMBER" } } } } },
    }),
  ]);

  const chip = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors ${
      active ? "sp-gradient text-white border-transparent" : "bg-white border-line text-slate-600 hover:border-brand"
    }`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">จัดการสมาชิก</h1>
        <Link href="/admin/users/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มสมาชิก
        </Link>
      </div>

      {/* บทบาทแต่ละฝ่าย */}
      <section className="mb-5" aria-label="กรองตามฝ่าย">
        <p className="text-sm text-slate-500 mb-2">สมาชิกแต่ละฝ่าย</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/users" className={chip(!dept)}>ทั้งหมด</Link>
          {departments.map((d) => (
            <Link key={d.id} href={`/admin/users?dept=${d.id}`} className={chip(dept === d.id)}>
              {deptName(d.position)}
              <span className="text-xs opacity-75">({d._count.deptMembers})</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="bg-white rounded-xl border border-line shadow-sm overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-cream text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ชื่อ / อีเมล</th>
              <th className="px-4 py-3 font-medium w-64">บทบาท</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32">สร้างเมื่อ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-deep">
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  {dept ? "ฝ่ายนี้ยังไม่มีสมาชิก" : "ยังไม่มีสมาชิก"}
                </td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-cream-light">
                <td className="px-4 py-3">
                  <div className="text-slate-800">
                    {u.name || "—"}
                    {u.id === me.id && <span className="ml-2 text-xs text-brand-deep bg-cream px-2 py-0.5 rounded-full">คุณ</span>}
                  </div>
                  <div className="text-slate-400 text-xs">
                    {u.username ? <span className="font-mono text-slate-600">@{u.username}</span> : <span className="text-amber-600">ยังไม่มีชื่อผู้ใช้</span>}
                    {" · "}{u.email}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`${BADGE[u.role] ?? BADGE.EDITOR} px-2 py-0.5 rounded-full text-xs`}>
                    {roleLabel(u.role, u.department ? deptName(u.department.position) : null)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={u.isActive
                    ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs"
                    : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {u.isActive ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{thaiDate(u.createdAt)}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link href={`/admin/users/${u.id}`} className="text-brand-deep hover:underline">แก้ไข</Link>
                  {u.id !== me.id && (
                    <DeleteButton action={deleteUser} id={u.id} label={u.email} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="text-xs text-slate-500 mt-3 space-y-1">
        <li><strong className="text-amber-700">ผู้ดูแลระบบ</strong> — ทำได้ทุกอย่าง รวมถึงจัดการสมาชิกและตั้งค่าเว็บ</li>
        <li><strong className="text-slate-700">เจ้าหน้าที่</strong> — จัดการเนื้อหาทั่วไปได้ทุกฝ่าย (ข่าว กิจกรรม เอกสาร บุคลากร หน่วยงาน ป๊อปอัพ)</li>
        <li><strong className="text-sky-700">สมาชิกฝ่าย</strong> — เพิ่ม/แก้ไข/ลบ กิจกรรม เอกสาร และระบบที่ให้บริการ ได้เฉพาะฝ่ายของตัวเอง</li>
      </ul>
    </div>
  );
}
