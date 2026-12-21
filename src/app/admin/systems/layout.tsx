import { requireDeptScopePage } from "@/lib/authz";

export default async function DeptScopedLayout({ children }: { children: React.ReactNode }) {
  await requireDeptScopePage("systems");
  return children;
}