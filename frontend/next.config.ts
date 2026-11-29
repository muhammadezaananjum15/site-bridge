import type {NextConfig} from 'next';
const nextConfig:NextConfig={
  poweredByHeader:false,
  distDir:process.env.NODE_ENV==='production'?'.next-production':'.next',
  experimental:{cpus:1},
  webpack(config, { isServer }) {
    if (!isServer) {
      config.resolve = config.resolve || {};
      config.resolve.fallback = {
        ...config.resolve.fallback,
        crypto: false,
        stream: false,
        buffer: false,
        fs: false,
        path: false,
      };
    }
    return config;
  },
};
export default nextConfig;
