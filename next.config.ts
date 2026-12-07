import createMDX from '@next/mdx';
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Pages stay in `.tsx`; the long prose lives in `content/*.mdx` and is imported by them (docs/content.md).
  pageExtensions: ['ts', 'tsx', 'mdx'],
  // The generated downloads client (`npm run generate`) imports its own files as `./runtime.js`, which is TypeScript source
  // (`runtime.ts`). TypeScript resolves that; webpack needs the alias.
  // The providers page is gone: the old links go to the models page for good.
  async redirects() {
    return [{source: '/:locale(en|fr)/providers', destination: '/:locale/models', permanent: true}];
  },
  webpack(config) {
    config.resolve.extensionAlias = {...config.resolve.extensionAlias, '.js': ['.ts', '.tsx', '.js']};
    return config;
  },
};

// Plugins are named by string, so the same options work under webpack (`next build --webpack`) and Turbopack (`next dev`).
const withMDX = createMDX({options: {remarkPlugins: ['remark-gfm']}});

export default withMDX(nextConfig);
