import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import { getLayoutData } from "@/lib/site";
import { resolveTheme, themeCssVars } from "@/lib/themes";
import { safeHref } from "@/lib/url";
import ScrollReveal from "@/components/ScrollReveal";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sarabun",
});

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
  const { setting: s, lang, t } = await getLayoutData();
  const themeVars = themeCssVars(resolveTheme(s?.theme, s?.primaryColor)) as React.CSSProperties;

  return (
    <html lang={lang} className={sarabun.variable} style={themeVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('sp-js')" }} />
      </head>
      <body>
        {children}
        <ScrollReveal />
        <ChatWidget
          labels={{
            title: t.chatTitle,
            subtitle: t.chatSubtitle,
            open: t.chatOpen,
            close: t.chatClose,
            placeholder: t.chatPlaceholder,
            send: t.chatSend,
            reset: t.chatReset,
            error: t.chatError,
          }}
        />
      </body>
    </html>
  );
}
