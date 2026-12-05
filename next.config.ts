import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.caigeproject.org.au',
        pathname: '/wp-content/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'yt3.googleusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.pixabay.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.ncuk.ac.uk',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.renews.co.nz',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.sydney.edu.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.psbedu.paris',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.inside.unsw.edu.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.jobs.unsw.edu.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'college.adelaide.edu.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.trinity.unimelb.edu.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.acspri.org.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.unimelb.edu.au',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'coursera-university-assets.s3.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.assethub.uwa.edu.au',
        pathname: '/**',
      },
    ],
  },
  // The old region pages (pre-redesign styling, unchecked statistics) now live inside Explore.
  async redirects() {
    return [
      { source: "/regions", destination: "/explore", permanent: true },
      { source: "/region/:name", destination: "/explore", permanent: true },
    ];
  },
  // Stop other sites framing RateMyUnits (clickjacking) and trim what referrers reveal.
  // The CSP only sets frame-ancestors; a full script policy would break AdSense and Analytics.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
