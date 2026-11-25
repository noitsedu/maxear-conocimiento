import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Solo se optimizan las portadas. Llevan «?v=<huella>» para que, al cambiar una imagen,
    // nunca se muestre la versión antigua guardada en caché.
    localPatterns: [{ pathname: "/portadas/**" }],
  },
  partialPrefetching: true,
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
