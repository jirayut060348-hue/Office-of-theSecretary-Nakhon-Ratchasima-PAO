import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PersonnelForm from "@/components/admin/PersonnelForm";

export const dynamic = "force-dynamic";

export default async function EditPersonnelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const personnel = await prisma.personnel.findUnique({ where: { id } });
  if (!personnel) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขบุคลากร</h1>
      <PersonnelForm personnel={personnel} />
    </div>
  );
}
