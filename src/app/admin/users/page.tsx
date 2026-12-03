import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/authz";
import { deleteUser } from "./actions";

export const dynamic = "force-dynamic";

function thaiDate(d: Date) {
  try {
    return new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(new Date(d));
  } catch {
    return "";
  }
}

export default async function UsersListPage() {
  const me = await requireAdminPage();
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">จัดการสมาชิก</h1>
        <Link href="/admin/users/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มสมาชิก
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-[#fdf6ec] text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ชื่อ / อีเมล</th>
              <th className="px-4 py-3 font-medium w-40">บทบาท</th>
              <th className="px-4 py-3 font-medium w-24">สถานะ</th>
              <th className="px-4 py-3 font-medium w-32">สร้างเมื่อ</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f6e8d4]">
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">ยังไม่มีสมาชิก</td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-[#fffaf4]">
                <td className="px-4 py-3">
                  <div className="text-slate-800">
                    {u.name || "—"}
                    {u.id === me.id && <span className="ml-2 text-xs text-[#b4560c] bg-[#fdf6ec] px-2 py-0.5 rounded-full">คุณ</span>}
                  </div>
                  <div className="text-slate-400 text-xs">
                    {u.username ? <span className="font-mono text-slate-600">@{u.username}</span> : <span className="text-amber-600">ยังไม่มีชื่อผู้ใช้</span>}
                    {" · "}{u.email}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={u.role === "ADMIN"
                    ? "text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full text-xs"
                    : "text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full text-xs"}>
                    {u.role === "ADMIN" ? "ผู้ดูแลระบบ" : "สมาชิก"}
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
                  <Link href={`/admin/users/${u.id}`} className="text-[#b4560c] hover:underline">แก้ไข</Link>
                  {u.id !== me.id && (
                    <DeleteButton action={deleteUser} id={u.id} label={u.email} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400 mt-3">
        สมาชิก (เจ้าหน้าที่) เข้าจัดการเนื้อหาได้ทุกส่วน · ผู้ดูแลระบบจัดการสมาชิกและตั้งค่าเว็บได้เพิ่ม
      </p>
    </div>
  );
}
