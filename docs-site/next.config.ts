import type { NextConfig } from "next";
import path from "path";

/**
 * This app lives in a React Native repo. Next infers the workspace root as the
 * parent folder (the RN lockfile), which breaks Turbopack's Google-font loader
 * on Vercel: `Can't resolve '@vercel/turbopack-next/internal/font/google/font'`.
 * Pin both roots to this package so they stay in sync.
 */
const appDir = path.join(__dirname);

const nextConfig: NextConfig = {
  outputFileTracingRoot: appDir,
  turbopack: {
    root: appDir,
  },
  // Without this a phone asks about every picture and tune again on each visit, and guests reopen an
  // invitation for the venue. A file replaced under the same name can take a day to be seen.
  async headers() {
    const keepADay = [
      { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
    ];
    return [
      { source: '/invitation/:file*', headers: keepADay },
      { source: '/sounds/:file*', headers: keepADay },
    ];
  },
};

export default nextConfig;
