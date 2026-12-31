import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Par défaut Next.js refuse les envois de plus de 1 Mo : les images ne passaient pas.
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
  },
};

export default nextConfig;
