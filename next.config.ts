import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // reqres.in user avatars
      { protocol: "https", hostname: "reqres.in" },
      // Google account profile photos (Google OAuth2)
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
