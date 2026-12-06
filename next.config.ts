import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {useTypeScriptCli: false},
  // The generated downloads client (`npm run generate`) imports its own files as `./runtime.js`, which is TypeScript source
  // (`runtime.ts`). TypeScript resolves that; webpack needs the alias.
  webpack(config) {
    config.resolve.extensionAlias = {...config.resolve.extensionAlias, '.js': ['.ts', '.tsx', '.js']};
    return config;
  },
};

export default nextConfig;
