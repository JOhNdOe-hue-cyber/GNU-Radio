import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return [
      {
        source: "/objectives",
        destination: "/tour/problem",
        permanent: true,
      },
      {
        source: "/design",
        destination: "/tour/how-it-works",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
