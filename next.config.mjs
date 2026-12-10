/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: '/blog/food',
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['radix-ui', 'lucide-react'],
  },
};

export default nextConfig;
