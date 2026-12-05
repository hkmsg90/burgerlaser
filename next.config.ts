import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // 목록 카드의 대표 사진만 800px WebP로 줄여 받는다.
    // 상세 화면 사진은 원본 URL을 그대로 쓴다.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/product-photos/**",
      },
    ],
    deviceSizes: [800],
    imageSizes: [800],
    qualities: [75],
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
