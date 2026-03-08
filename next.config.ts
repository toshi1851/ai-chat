import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel でのストリーミングレスポンスを有効にする
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
