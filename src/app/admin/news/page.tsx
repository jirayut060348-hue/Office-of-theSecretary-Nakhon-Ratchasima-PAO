import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { prisma } from "@/lib/prisma";
import { deleteNews } from "./actions";
import { deptName } from "@/lib/departments";

export const dynamic = "force-dynamic";

async function getNews() {
  try {
    return await prisma.news.findMany({ orderBy: { publishedAt: "desc" }, include: { department: { select: { position: true } } } });
  } catch {
    return [];
  }
}

export default async function NewsListPage() {
  const news = await getNews();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">ข่าวประชาสัมพันธ์</h1>
        <Link
          href="/admin/news/new"
          className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium"
        >
          + เพิ่มข่าว
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-line shadow-sm overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-cream text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">หัวข้อ</th>
              <th className="px-4 py-3 font-medium w-44">ฝ่าย</th>
              <th className="px-4 py-3 font-medium w-28">สถานะ</th>
              <th className="px-4 py-3 font-medium w-40">วันที่</th>
              <th className="px-4 py-3 font-medium w-32 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-deep">
            {news.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  ยังไม่มีข่าว
                </td>
              </tr>
            )}
            {news.map((n) => (
              <tr key={n.id} className="hover:bg-cream-light">
                <td className="px-4 py-3 text-slate-800">{n.title}</td>
                <td className="px-4 py-3 text-slate-600">{n.department ? deptName(n.department.position) : <span className="text-slate-400">—</span>}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      n.isActive
                        ? "text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-xs"
                        : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full text-xs"
                    }
                  >
                    {n.isActive ? "เผยแพร่" : "ซ่อน"}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(
                    n.publishedAt
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link
                    href={`/admin/news/${n.id}`}
                    className="text-brand-deep hover:underline"
                  >
                    แก้ไข
                  </Link>
                  <DeleteButton action={deleteNews} id={n.id} label={n.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
