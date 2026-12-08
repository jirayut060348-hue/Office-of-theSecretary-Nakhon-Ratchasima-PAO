import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/admin/ActionForm";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteStructureMember, saveStructureInfo } from "./actions";

export const dynamic = "force-dynamic";

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

/** จัดการผังโครงสร้างฝ่าย (หน้าโปรไฟล์ของบุคลากรคนนี้) — เฉพาะ ADMIN (ดู layout.tsx) */
export default async function StructurePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.personnel.findUnique({
    where: { id },
    include: { structureMembers: { orderBy: [{ level: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }] } },
  });
  if (!p) notFound();

  // จัดกลุ่มตามชื่องาน (ลำดับกลุ่ม = ตามคนแรกของงานนั้น) · ไม่ระบุงานอยู่กลุ่มแรก
  const groups: { section: string | null; members: typeof p.structureMembers }[] = [];
  for (const m of p.structureMembers) {
    let g = groups.find((x) => x.section === m.section);
    if (!g) { g = { section: m.section, members: [] }; groups.push(g); }
    g.members.push(m);
  }
  groups.sort((a, b) => Number(a.section !== null) - Number(b.section !== null));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/personnel" className="text-sm text-brand-deep hover:underline">← ทำเนียบบุคลากร</Link>
        <h1 className="mt-2 text-xl font-bold text-slate-800">🗂 โครงสร้างฝ่าย — {p.name}</h1>
        <p className="text-sm text-slate-500">ผู้เข้าชมกดการ์ดของ {p.name} แล้วจะเห็นผังนี้ · แก้ไขได้เฉพาะผู้ดูแลระบบ</p>
      </div>

      {/* หัวข้อผัง */}
      <ActionForm action={saveStructureInfo} className="bg-white rounded-xl border border-line shadow-sm p-5 space-y-4">
        <input type="hidden" name="personnelId" value={p.id} />
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">หัวข้อ (ไทย)</label>
            <input name="structureTitle" defaultValue={p.structureTitle ?? ""} placeholder="เช่น โครงสร้างฝ่ายอำนวยการ" className={input} />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">หัวข้อ (อังกฤษ)</label>
            <input name="structureTitleEn" defaultValue={p.structureTitleEn ?? ""} className={input} />
          </div>
        </div>
        {p.structureImageUrl && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800 space-y-2">
            <p>
              มีรูปผังแบบเดิมอยู่ —{" "}
              {p.structureMembers.length > 0
                ? "ตอนนี้หน้าเว็บแสดงผังรายชื่อแทนแล้ว"
                : "หน้าเว็บจะแสดงรูปนี้จนกว่าจะเพิ่มรายชื่อคนแรก"}{" "}
              (<a href={p.structureImageUrl} target="_blank" rel="noopener noreferrer" className="underline">ดูรูปเดิม ↗</a>)
            </p>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="removeOldImage" /> ลบรูปผังแบบเดิมทิ้ง
            </label>
          </div>
        )}
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึกหัวข้อ</button>
      </ActionForm>

      {/* รายชื่อในผัง */}
      <div className="bg-white rounded-xl border border-line shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-line">
          <h2 className="font-semibold text-slate-800">รายชื่อในผัง ({p.structureMembers.length} คน)</h2>
          <div className="flex gap-2">
            <a href={`/personnel/${p.id}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 text-sm">
              ดูหน้าเว็บ ↗
            </a>
            <Link href={`/admin/personnel/${p.id}/structure/new`} className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
              + เพิ่มคน
            </Link>
          </div>
        </div>

        {p.structureMembers.length === 0 ? (
          <p className="p-8 text-center text-slate-400">ยังไม่มีรายชื่อ — กด “+ เพิ่มคน” เพื่อเริ่มสร้างผัง</p>
        ) : (
          groups.map((g) => (
            <div key={g.section ?? ""} className="border-b border-line last:border-b-0">
              <p className={`px-4 pt-3 text-sm font-semibold ${g.section ? "text-brand-deep" : "text-slate-400"}`}>
                {g.section ? `📁 ${g.section}` : "ไม่ระบุงาน (หัวหน้า / แถวบน)"}{" "}
                <span className="font-normal text-xs text-slate-400">· {g.members.length} คน</span>
              </p>
              <ul className="divide-y divide-cream-deep">
                {g.members.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 px-4 py-3 hover:bg-cream-light">
                    <span className="w-10 h-12 shrink-0 rounded-md overflow-hidden bg-cream-deep border border-line grid place-items-center text-slate-400">
                      {m.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span aria-hidden>👤</span>
                      )}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-slate-800">{m.name}</span>
                      {m.position && <span className="block text-xs text-slate-500">{m.position}</span>}
                    </span>
                    <span className="text-xs text-slate-400 w-28 text-right">ชั้น {m.level} · ลำดับ {m.sortOrder}</span>
                    <span className="text-sm space-x-3 shrink-0">
                      <Link href={`/admin/personnel/${p.id}/structure/${m.id}`} className="text-brand-deep hover:underline">แก้ไข</Link>
                      <DeleteButton action={deleteStructureMember} id={m.id} label={m.name} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
