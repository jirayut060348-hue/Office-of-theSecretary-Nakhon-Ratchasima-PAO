import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { DEFAULT_TERMS, getSiteSetting } from "@/lib/siteSettings";
import { getLayoutData } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name, t } = await getLayoutData();
  return { title: `${t.terms} | ${name}` };
}

export default async function TermsPage() {
  const [s, { t }] = await Promise.all([getSiteSetting(), getLayoutData()]);
  return <PolicyPage title={t.terms} body={s?.termsOfService} fallback={DEFAULT_TERMS} />;
}
