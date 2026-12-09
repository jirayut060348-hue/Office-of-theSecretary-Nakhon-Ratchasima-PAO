/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ไม่ให้ ESLint บล็อกการ build (ตรวจแยกด้วย npm run lint ได้)
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return {
      // รูปที่อัปโหลดหลัง build: ไม่มีไฟล์ static → ส่งไปให้ /api/uploads อ่านจากดิสก์
      fallback: [{ source: "/uploads/:path*", destination: "/api/uploads/:path*" }],
    };
  },
};

export default nextConfig;
