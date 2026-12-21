import { requireAdminPage } from "@/lib/authz";

export default async function EServiceAdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return children;
}
