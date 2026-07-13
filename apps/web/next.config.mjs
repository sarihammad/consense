/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 is a native module — keep it external from the server bundle.
  serverExternalPackages: ["better-sqlite3"],
  // Allow importing TS source directly from the workspace core package.
  transpilePackages: ["@consensus/core"],
};

export default nextConfig;
