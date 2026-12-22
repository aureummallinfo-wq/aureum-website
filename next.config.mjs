import { WORDPRESS_REDIRECTS } from './src/features/content-seo/redirects.mjs';

// Every outside origin the site loads from: analytics (only when their IDs are set), the Google map and the
// virtual tours. Next.js injects inline scripts and styles, so 'unsafe-inline' stays until pages use nonces.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com https://connect.facebook.net",
  "frame-src 'self' https://maps.google.com https://www.google.com https://360-aureum-virtual.vercel.app https://*.d5render.com",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

const securityHeaders = [
  // `next dev` needs eval and a websocket for hot reload, so the policy applies to production builds only.
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: contentSecurityPolicy }] : []),
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
];

const cacheHeaders = [
  // Next's build manifest uses content hashes, so these files are safe to keep forever.
  {
    source: '/_next/static/:path*',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
  },
  // Public media keeps its filename when it is updated, so use a long but finite TTL.
  {
    source: '/assets/:path*',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }],
  },
  {
    source: '/video/:path*',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
  },
  {
    source: '/_next/image',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
  },
  // Lead endpoints must never be cached by a browser, proxy, or CDN.
  {
    source: '/api/:path*',
    headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0, must-revalidate' }],
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    agentUpgrade: false,
  },
  // Keep one crawlable URL shape across every static and dynamic route.
  trailingSlash: false,
  allowedDevOrigins: ['127.0.0.1'],
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      ...cacheHeaders,
      // Keep every *.vercel.app preview/deployment URL out of Google. Crawling stays allowed so Google can
      // see this header and drop pages it has already indexed; aureummall.info is not affected.
      {
        source: '/:path*',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  async redirects() {
    const canonicalHostRule = {
      source: '/:path*',
      has: [{ type: 'host', value: 'www.aureummall.info' }],
      destination: 'https://aureummall.info/:path*',
      statusCode: 301,
    };
    // The launch plan calls for explicit 301 redirects. Next's `permanent: true`
    // emits 308, so translate the authored redirect map to the required status.
    const rules = WORDPRESS_REDIRECTS.map(({ permanent, ...rule }) => ({
      ...rule,
      statusCode: permanent ? 301 : 302,
    }));
    const slashRules = rules
      .filter((rule) => !rule.source.includes(':') && !rule.source.endsWith('/'))
      .map((rule) => ({ ...rule, source: `${rule.source}/` }));
    return [canonicalHostRule, ...rules, ...slashRules];
  }
};

export default nextConfig;
