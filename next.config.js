/** @type {import('next').NextConfig} */
if (
  process.env.NODE_ENV === "production" &&
  !process.env.NEXT_PUBLIC_SITE_URL?.trim()
) {
  console.warn(
    "[portfolio] NEXT_PUBLIC_SITE_URL is not set. Set it to your canonical HTTPS URL for stable canonical tags and social previews.",
  );
}

// Instant Navigation testing API for Playwright `instant()` (CI / local e2e only).
const exposeTestingApi = process.env.EXPOSE_TESTING_API === "1";

const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  skipTrailingSlashRedirect: true,
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  // Forward browser warn/error to the terminal so agents reading `next dev`
  // output see client failures (AI agents guide — Runtime visibility).
  logging: {
    browserToTerminal: "warn",
  },
  experimental: {
    // Keep "latest" for tip-tracking minors; use `npx next@canary upgrade --agent=security`
    // (or temporarily "security") when responding to a patch-only advisory.
    agentUpgrade: "latest",
    agentFeedback: true,
    // Built-in `/_next/mcp` for next-devtools-mcp / next-dev-loop (default true).
    mcpServer: true,
    requestInsights: true,
    turbopackRustReactCompiler: true,
    // turbopackGc defaults to true in 16.5; keep explicit opt-in.
    turbopackGc: true,
    turbopackLazyDynamicImports: true,
    turbopackPluginRuntimeStrategy: "workerThreads",
    exposeTestingApiInProductionBuild: exposeTestingApi,
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "react-grid-layout",
      "react-leaflet",
      "leaflet",
      "maplibre-gl",
    ],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85, 90, 92],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 144, 192, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Map marker avatars are static imports under `/public` (no entry needed)
    // or absolute URLs — allow common avatar/CDN hosts.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "private-avatars.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.discordapp.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },
};

module.exports = nextConfig;
