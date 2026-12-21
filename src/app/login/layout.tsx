import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ | สำนักปลัด อบจ.นครราชสีมา",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
