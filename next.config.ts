import type { NextConfig } from "next";

/**
 * What a page may load. Scripts: our own, plus YouTube's player API, which
 * YouTubePlayer adds (it loads a second file from the same host). Next writes
 * small inline scripts into cached pages, and a nonce would make every page
 * render per request, so inline scripts stay allowed. A new embed or outside
 * script has to be added here.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.youtube.com${
    process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""
  }`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://img.youtube.com",
  "font-src 'self'",
  `connect-src 'self'${process.env.NODE_ENV === "development" ? " ws:" : ""}`,
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://*.granicus.com https://granicus.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        // YouTube's static thumbnail CDN — used by YouTubePlayer to show a
        // real poster frame instead of a black box while the IFrame API
        // loads (FEAT-VIDEO-POSTER-001).
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
    ],
  },
};

export default nextConfig;
