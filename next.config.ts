import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // Vercel 서버리스 함수 번들에 전생 기록부(xlsx)를 포함시킨다.
  outputFileTracingIncludes: {
    "/api/past-life": ["./data/past-lives.xlsx"],
  },
};

export default nextConfig;
