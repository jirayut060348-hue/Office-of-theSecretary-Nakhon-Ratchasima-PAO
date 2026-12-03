import { requireAdminPage } from "@/lib/authz";
import UserForm from "@/components/admin/UserForm";

export default async function NewUserPage() {
  await requireAdminPage();
  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">เพิ่มสมาชิก</h1>
      <UserForm />
    </div>
  );
}
