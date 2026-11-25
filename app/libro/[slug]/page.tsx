import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Inicio from "@/components/Inicio";
import { fichaDe } from "@/lib/fichas";
import { libros } from "@/lib/libros";

// Cada libro tiene su propia dirección (/libro/sapiens…) para poder compartirlo.
// Se genera una página por libro al compilar.
// Imagen para compartir (la general de la web; ver app/opengraph-image.tsx)
const IMAGEN = { url: "/opengraph-image", width: 1200, height: 628, alt: "¿Cómo maxear tu conocimiento? 52 libros, uno por semana." };

export function generateStaticParams() {
  return libros.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(props: PageProps<"/libro/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const libro = libros.find((l) => l.slug === slug);
  if (!libro) return {};
  const titulo = `${libro.titulo} · ¿Cómo maxear tu conocimiento?`;
  const descripcion = fichaDe(slug).subtitulo || `${libro.titulo}, de ${libro.autor}`;
  // Al compartir un libro: su título y su frase, con la misma imagen de la web
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/libro/${slug}` },
    openGraph: { type: "article", url: `/libro/${slug}`, title: titulo, description: descripcion, images: [IMAGEN] },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [{ ...IMAGEN, url: "/twitter-image" }] },
  };
}

export default async function PaginaLibro(props: PageProps<"/libro/[slug]">) {
  const { slug } = await props.params;
  if (!libros.some((l) => l.slug === slug)) notFound();
  return <Inicio slugAbierto={slug} />;
}
