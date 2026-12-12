import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/*
 * Security headers for every route. The site has no server code and loads
 * nothing from other sites, so the policy can be strict:
 * - connect-src 'self' is the one that backs the privacy promise: even a bug
 *   or a compromised dependency couldn't send data to another origin.
 * - Scripts allow 'unsafe-inline' because Next's own inline payload scripts
 *   and the loading screen's <head> script (src/lib/intro.ts) need it; nonces
 *   would force every page to render dynamically
 *   (node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md).
 * - Dev also needs 'unsafe-eval' for Turbopack's dev runtime.
 * - Workers may start from a blob: URL (how the bundler can boot a worker).
 * HSTS is left to the host: Vercel sends it on its own domains.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
