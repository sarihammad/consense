import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow importing TS source directly from the workspace core package.
  transpilePackages: ["@consense/core"],
  // Next infers the workspace root by walking up for the nearest lockfile,
  // and picks up an unrelated one in the home directory above this repo
  // otherwise — pin it explicitly to the actual monorepo root instead.
  outputFileTracingRoot: path.join(__dirname, "../.."),
  // babel-plugin-react-compiler is only a real dependency of the MOBILE app's
  // babel preset (Expo SDK 54+) — but it's an optional peer of Next itself,
  // and this is one pnpm lockfile for the whole workspace, so Next silently
  // auto-detects it as resolvable and turns on React Compiler here too. This
  // app was never written against React Compiler's stricter rules and has no
  // runtime for it installed — explicitly off, not just unconfigured.
  experimental: { reactCompiler: false },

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
