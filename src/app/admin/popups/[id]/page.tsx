import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PopupForm from "@/components/admin/PopupForm";

export const dynamic = "force-dynamic";

export default async function EditPopupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const popup = await prisma.popup.findUnique({ where: { id } });
  if (!popup) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขป๊อปอัพ</h1>
      <PopupForm popup={popup} />
    </div>
  );
}
