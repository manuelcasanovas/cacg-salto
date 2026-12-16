import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // Catálogo leído desde Google Sheets: se refresca cada 2 minutos.
    catalogo: {
      stale: 60,
      revalidate: 120,
      expire: 3600,
    },
  },
  // La historia ahora es una sección del inicio: los enlaces viejos van ahí.
  async redirects() {
    return [{ source: "/historia", destination: "/#historia", permanent: true }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "drive.google.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
