import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/supply-chain-hub" : "",
  assetPrefix: isProd ? "/supply-chain-hub/" : "",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
