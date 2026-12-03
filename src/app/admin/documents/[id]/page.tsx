import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DocumentForm from "@/components/admin/DocumentForm";

export const dynamic = "force-dynamic";

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขเอกสาร</h1>
      <DocumentForm document={document} />
    </div>
  );
}
