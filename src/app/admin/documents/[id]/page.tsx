import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deptWhere, requireDeptScopePage } from "@/lib/authz";
import DocumentForm from "@/components/admin/DocumentForm";

export const dynamic = "force-dynamic";

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const scope = await requireDeptScopePage("documents");
  const { id } = await params;
  // สมาชิกฝ่ายเปิดได้เฉพาะของฝ่ายตัวเอง (ของฝ่ายอื่น → 404)
  const document = await prisma.document.findFirst({ where: { id, ...deptWhere(scope) } });
  if (!document) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขเอกสาร</h1>
      <DocumentForm document={document} />
    </div>
  );
}
