const nextConfig = {
  async rewrites() {
    return {
      fallback: [{ source: "/uploads/:path*", destination: "/api/uploads/:path*" }],
    };
  },
};

export default nextConfig;
