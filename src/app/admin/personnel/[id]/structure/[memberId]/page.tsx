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
  const member = await prisma.structureMember.findFirst({ where: { id: memberId, personnelId: id } });
  if (!member) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขคนในผังโครงสร้าง</h1>
      <StructureMemberForm personnelId={id} member={member} />
    </div>
  );
}
