import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EServiceForm from "@/components/admin/EServiceForm";

export const dynamic = "force-dynamic";

export default async function EditEServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await prisma.eService.findUnique({ where: { id } });
  if (!service) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขบริการ E-Service</h1>
      <EServiceForm service={service} />
    </div>
  );
}
