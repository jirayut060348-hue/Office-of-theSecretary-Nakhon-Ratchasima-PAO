import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SystemForm from "@/components/admin/SystemForm";

export const dynamic = "force-dynamic";

export default async function EditSystemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const system = await prisma.onlineSystem.findUnique({ where: { id } });
  if (!system) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขระบบออนไลน์</h1>
      <SystemForm system={system} />
    </div>
  );
}
