/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ไม่ให้ ESLint บล็อกการ build (ตรวจแยกด้วย npm run lint ได้)
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
