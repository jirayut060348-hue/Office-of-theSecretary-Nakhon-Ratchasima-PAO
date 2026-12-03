import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ | สำนักปลัด อบจ.นครราชสีมา",
  robots: { index: false, follow: false }, // ไม่ให้หน้า login ขึ้นในผลค้นหา
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
