/** @type {import('next').NextConfig} */
const nextConfig = {
    eslint: {
        ignoreDuringBuilds: true,
    },
    images: {
        remotePatterns: [
            { protocol: "https", hostname: "coin-images.coingecko.com" },
            { protocol: "https", hostname: "assets.coingecko.com" },
            { protocol: "https", hostname: "**.coingecko.com" },
        ],
    },
};

module.exports = nextConfig;
