import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Tipografía Geist. Next.js la descarga al compilar y la sirve desde la propia web
// (los visitantes no se conectan a Google).
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

// Título y descripción que aparecen en la pestaña del navegador y en buscadores.
export const metadata: Metadata = {
  title: "¿Cómo maxear tu conocimiento?",
  description: "52 libros, uno para cada semana del año",
};

// Plantilla común a todas las páginas de la web.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="bg-fondo font-sans text-tinta antialiased">{children}</body>
    </html>
  );
}
