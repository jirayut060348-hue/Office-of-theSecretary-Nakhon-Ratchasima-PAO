import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { DEFAULT_TERMS, getSiteSetting } from "@/lib/siteSettings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "เงื่อนไขการใช้งาน | สำนักปลัด อบจ.นครราชสีมา" };

export default async function TermsPage() {
  const s = await getSiteSetting();
  return <PolicyPage title="เงื่อนไขการใช้งาน" body={s?.termsOfService} fallback={DEFAULT_TERMS} />;
}
