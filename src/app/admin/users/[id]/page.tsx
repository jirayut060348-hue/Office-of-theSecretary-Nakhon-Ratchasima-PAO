import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/authz";
import { getDepartmentOptions } from "@/lib/departments";
import UserForm from "@/components/admin/UserForm";

export const dynamic = "force-dynamic";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const [user, departments] = await Promise.all([prisma.user.findUnique({ where: { id } }), getDepartmentOptions()]);
  if (!user) notFound();

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">แก้ไขสมาชิก</h1>
      <UserForm user={user} departments={departments} />
    </div>
  );
}
