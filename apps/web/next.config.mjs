/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow importing TS source directly from the workspace core package.
  transpilePackages: ["@consensus/core"],
};

export default nextConfig;
