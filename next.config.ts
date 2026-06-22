import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Keep Prisma on the Node runtime so Turbopack doesn't cache a stale generated client.
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg", "pg", "@aws-sdk/client-s3"],
}

export default nextConfig
