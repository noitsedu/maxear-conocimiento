import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Inicio from "@/components/Inicio";
import { fichaDe } from "@/lib/fichas";
import { libros } from "@/lib/libros";

// Cada libro tiene su propia dirección (/libro/sapiens…) para poder compartirlo.
// Se genera una página por libro al compilar.
export function generateStaticParams() {
  return libros.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(props: PageProps<"/libro/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const libro = libros.find((l) => l.slug === slug);
  if (!libro) return {};
  return {
    title: `${libro.titulo} · ¿Cómo maxear tu conocimiento?`,
    description: fichaDe(slug).subtitulo || `${libro.titulo}, de ${libro.autor}`,
  };
}

export default async function PaginaLibro(props: PageProps<"/libro/[slug]">) {
  const { slug } = await props.params;
  if (!libros.some((l) => l.slug === slug)) notFound();
  return <Inicio slugAbierto={slug} />;
}
