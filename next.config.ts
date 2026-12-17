import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/author-2", destination: "/#author", permanent: true },
      { source: "/events", destination: "/#news", permanent: true },
      { source: "/freebies", destination: "/stories", permanent: true },
      { source: "/category/freebies", destination: "/stories", permanent: true },
      {
        source: "/2023/10/02/the-eternal-goodbye",
        destination: "/stories/the-eternal-goodbye",
        permanent: true,
      },
      {
        source: "/2023/10/11/the-wish-that-killed-us",
        destination: "/stories/the-wish-that-killed-us",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
