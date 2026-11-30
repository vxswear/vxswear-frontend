/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'coresg-normal.trae.ai' },
      // Admin-uploaded images served by the API from MongoDB at /api/v1/media.
      { protocol: 'http', hostname: 'localhost', port: '5000', pathname: '/api/v1/media/**' },
    ],
  },
}

export default nextConfig
