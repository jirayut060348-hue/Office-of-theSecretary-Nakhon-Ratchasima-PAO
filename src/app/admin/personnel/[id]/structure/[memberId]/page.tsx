import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import StructureMemberForm from "@/components/admin/StructureMemberForm";

export const dynamic = "force-dynamic";

export default async function EditStructureMemberPage({
  params,
}: {
  params: Promise<{ id: string; memberId: string }>;
}) {
  const { id, memberId } = await params;
  const [member, sections] = await Promise.all([
    prisma.structureMember.findFirst({ where: { id: memberId, personnelId: id } }),
    prisma.structureMember.findMany({ where: { personnelId: id, section: { not: null } }, distinct: ["section"], select: { section: true } }),
  ]);
  if (!member) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขคนในผังโครงสร้าง</h1>
      <StructureMemberForm personnelId={id} member={member} sections={sections.map((s) => s.section!)} />
    </div>
  );
}
