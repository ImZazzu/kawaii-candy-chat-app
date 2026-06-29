import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@kawaii/core", "@kawaii/db"],
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/adapter-pg",
    "pg",
    "@aws-sdk/client-s3",
    "bcryptjs",
  ],
};

export default nextConfig;
