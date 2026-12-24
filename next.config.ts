import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Las portadas ya se guardan ligeras (640 px de alto). Vercel limita cuántas imágenes ajusta gratis
    // al mes y con cientos de portadas se agotaría: se sirven tal cual.
    unoptimized: true,
  },
  // Llevan «?v=<huella>»: el navegador puede guardarlas siempre, y si una cambia, cambia su dirección
  headers: async () => [{ source: "/portadas/:archivo", has: [{ type: "query", key: "v" }], headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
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
