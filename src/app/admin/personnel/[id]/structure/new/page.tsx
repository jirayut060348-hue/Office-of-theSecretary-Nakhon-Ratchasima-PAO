import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import StructureMemberForm from "@/components/admin/StructureMemberForm";

export const dynamic = "force-dynamic";

export default async function NewStructureMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, sections] = await Promise.all([
    prisma.personnel.findUnique({ where: { id }, select: { id: true, name: true } }),
    prisma.structureMember.findMany({ where: { personnelId: id, section: { not: null } }, distinct: ["section"], select: { section: true } }),
  ]);
  if (!p) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">เพิ่มคนในผังโครงสร้าง — {p.name}</h1>
      <StructureMemberForm personnelId={p.id} sections={sections.map((s) => s.section!)} />
    </div>
  );
}
