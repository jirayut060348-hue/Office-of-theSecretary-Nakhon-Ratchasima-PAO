import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { DEFAULT_PRIVACY, getSiteSetting } from "@/lib/siteSettings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว | สำนักปลัด อบจ.นครราชสีมา" };

export default async function PrivacyPolicyPage() {
  const s = await getSiteSetting();
  return <PolicyPage title="นโยบายความเป็นส่วนตัว" body={s?.privacyPolicy} fallback={DEFAULT_PRIVACY} />;
}
