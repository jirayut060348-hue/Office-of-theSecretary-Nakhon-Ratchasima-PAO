import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deptWhere, requireDeptScopePage } from "@/lib/authz";
import SystemForm from "@/components/admin/SystemForm";

export const dynamic = "force-dynamic";

export default async function EditSystemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const scope = await requireDeptScopePage("systems");
  const { id } = await params;
  // สมาชิกฝ่ายเปิดได้เฉพาะของฝ่ายตัวเอง (ของฝ่ายอื่น → 404)
  const system = await prisma.onlineSystem.findFirst({ where: { id, ...deptWhere(scope) } });
  if (!system) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขระบบออนไลน์</h1>
      <SystemForm system={system} />
    </div>
  );
}
