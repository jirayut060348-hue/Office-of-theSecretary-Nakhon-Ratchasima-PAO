import { requireStaffPage } from "@/lib/authz";

export default async function StaffOnlyLayout({ children }: { children: React.ReactNode }) {
  await requireStaffPage();
  return children;
}