import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import "./globals.css";

// ฟอนต์ Sarabun (ฟอนต์ราชการไทย) — โหลดผ่าน next/font เก็บไฟล์ไว้ในเว็บเอง ไม่กระพริบ
const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sarabun",
});

export const metadata: Metadata = {
  title: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  description:
    "เว็บไซต์สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา Office of the Secretary, Nakhon Ratchasima PAO",
  keywords: ["สำนักปลัด", "อบจ", "นครราชสีมา", "โคราช", "องค์การบริหารส่วนจังหวัด"],
  icons: { icon: "/logo.png", apple: "/logo.png" },
  openGraph: {
    title: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
    description: "เว็บไซต์สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
    type: "website",
    locale: "th_TH",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={sarabun.variable}>
      <body>{children}</body>
    </html>
  );
}
