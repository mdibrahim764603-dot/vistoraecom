/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['*', 'localhost', '127.0.0.1', '0.0.0.0'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
};

module.exports = nextConfig;
