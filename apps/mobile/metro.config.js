// Metro config for the pnpm monorepo. Lets Metro resolve and transpile the
// shared @consensus/core TypeScript sources from the workspace root.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch the whole monorepo so changes to @consensus/core hot-reload.
config.watchFolders = [workspaceRoot];

// Resolve modules from both the app and the workspace root.
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];
config.resolver.disableHierarchicalLookup = false;

// The shared @consensus/core package uses the "exports" field (incl. the
// ./client subpath). Enable Metro's package-exports resolution so those map
// to the TypeScript sources.
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
