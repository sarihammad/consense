/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow importing TS source directly from the workspace core package.
  transpilePackages: ["@consensus/core"],

  async headers() {
    return [
      {
        // Applies everywhere except the SSE stream, which sets its own
        // headers and shouldn't be cached or framed differently.
        source: "/((?!api/).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
