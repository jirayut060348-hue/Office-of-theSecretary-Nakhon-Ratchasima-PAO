import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deptWhere, requireDeptScopePage } from "@/lib/authz";
import ActivityForm from "@/components/admin/ActivityForm";

export const dynamic = "force-dynamic";

export default async function EditActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const scope = await requireDeptScopePage("activities");
  const { id } = await params;
  // สมาชิกฝ่ายเปิดได้เฉพาะของฝ่ายตัวเอง (ของฝ่ายอื่น → 404)
  const activity = await prisma.activity.findFirst({
    where: { id, ...deptWhere(scope) },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!activity) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขกิจกรรม</h1>
      <ActivityForm activity={activity} />
    </div>
  );
}
