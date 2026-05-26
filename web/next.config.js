/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Required for Docker/Vercel production build
  output: 'standalone',
  images: {
    unoptimized: true
  },
  // Explicitly expose the backend URL env var to the browser
  env: {
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || '',
  },
};

module.exports = nextConfig;
