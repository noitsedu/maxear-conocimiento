import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DESCRIPCION, TITULO, URL_SITIO, USUARIO_X } from "@/lib/sitio";
import "./globals.css";

// Tipografía Geist. Next.js la descarga al compilar y la sirve desde la propia web
// (los visitantes no se conectan a Google).
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

// Título y descripción (pestaña del navegador y buscadores) y tarjetas para compartir.
// La imagen la generan app/opengraph-image.tsx y app/twitter-image.tsx.
export const metadata: Metadata = {
  metadataBase: URL_SITIO, // convierte las rutas en direcciones absolutas https://…
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: TITULO,
    title: TITULO,
    description: DESCRIPCION,
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
    ...(USUARIO_X ? { site: USUARIO_X, creator: USUARIO_X } : {}),
  },
};

// Plantilla común a todas las páginas de la web.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="bg-fondo font-sans text-tinta antialiased">{children}</body>
    </html>
  );
}
