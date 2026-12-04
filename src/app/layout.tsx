import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import { getLayoutData } from "@/lib/site";
import { resolveTheme, themeCssVars } from "@/lib/themes";
import { safeHref } from "@/lib/url";
import "./globals.css";

// ฟอนต์ Sarabun (ฟอนต์ราชการไทย) — โหลดผ่าน next/font เก็บไฟล์ไว้ในเว็บเอง ไม่กระพริบ
const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sarabun",
});

/** ชื่อเว็บ / คำอธิบาย / favicon มาจากหลังบ้าน → ตั้งค่าเว็บ (ตามภาษาที่แสดง) */
export async function generateMetadata(): Promise<Metadata> {
  const { setting: s, name, nameAlt, logo, lang } = await getLayoutData();
  const icon = safeHref(s?.faviconUrl) ?? logo;
  const description =
    (lang === "en" ? s?.descriptionEn || s?.description : s?.description) ||
    [name, nameAlt].filter(Boolean).join(" — ");
  return {
    title: name,
    description,
    keywords: ["สำนักปลัด", "อบจ", "นครราชสีมา", "โคราช", "องค์การบริหารส่วนจังหวัด"],
    icons: { icon, apple: icon },
    openGraph: {
      title: name,
      description,
      type: "website",
      locale: lang === "en" ? "en_US" : "th_TH",
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { setting: s, lang } = await getLayoutData();
  // ธีมสีที่เลือกในหลังบ้าน → CSS variables (Tailwind: bg-brand, text-brand-deep, border-line ฯลฯ)
  const themeVars = themeCssVars(resolveTheme(s?.theme, s?.primaryColor)) as React.CSSProperties;

  return (
    <html lang={lang} className={sarabun.variable} style={themeVars}>
      <body>{children}</body>
    </html>
  );
}
