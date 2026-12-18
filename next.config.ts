import type { NextConfig } from "next";
import wordpressRedirects from "./wordpress-redirects.json";

const nextConfig: NextConfig = {
  output: process.env.DEYVOS_STATIC_EXPORT === "1" ? "export" : undefined,
  async redirects() {
    return Object.entries(wordpressRedirects).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
