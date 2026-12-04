import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { DEFAULT_PRIVACY, getSiteSetting } from "@/lib/siteSettings";
import { getLayoutData } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name, t } = await getLayoutData();
  return { title: `${t.privacy} | ${name}` };
}

export default async function PrivacyPolicyPage() {
  const [s, { t }] = await Promise.all([getSiteSetting(), getLayoutData()]);
  return <PolicyPage title={t.privacy} body={s?.privacyPolicy} fallback={DEFAULT_PRIVACY} />;
}
