import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Solo se optimizan las portadas. Llevan «?v=<huella>» para que, al cambiar una imagen,
    // nunca se muestre la versión antigua guardada en caché.
    localPatterns: [{ pathname: "/portadas/**" }],
  },
  // La imagen para compartir una lista lee las portadas del disco: hay que incluirlas al publicar
  outputFileTracingIncludes: { "/api/imagen": ["./public/portadas/*.jpg"] },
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
