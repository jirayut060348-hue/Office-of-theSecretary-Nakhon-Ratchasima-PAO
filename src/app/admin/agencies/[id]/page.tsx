import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AgencyForm from "@/components/admin/AgencyForm";

export const dynamic = "force-dynamic";

export default async function EditAgencyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agency = await prisma.agency.findUnique({ where: { id } });
  if (!agency) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขหน่วยงาน</h1>
      <AgencyForm agency={agency} />
    </div>
  );
}
