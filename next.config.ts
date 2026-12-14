import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/cafe-menu",
        destination: "/menu",
        permanent: true,
      },
      {
        source: "/s/shop",
        destination: "/shop",
        permanent: true,
      },
      {
        source: "/for-tampa-locals",
        destination: "/events",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
