import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Supabase Storage에서 서빙되는 작업 사진(외부 도메인)을 next/image가
  // 아니라 일반 <img>로 표시하므로 별도 remotePatterns 설정은 필요 없다.
  // (사진은 Storage public URL을 그대로 사용한다.)
  reactStrictMode: true,
};

export default nextConfig;
