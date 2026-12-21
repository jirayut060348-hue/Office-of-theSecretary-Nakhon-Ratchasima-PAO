import { requireStaffPage } from "@/lib/authz";

export default async function StructureLayout({ children }: { children: React.ReactNode }) {
  await requireStaffPage();
  return children;
}
