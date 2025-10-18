/** @type {import('next').nextConfig} */
const nextConfig = {
  output: 'standalone',

  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

module.exports = nextConfig;
