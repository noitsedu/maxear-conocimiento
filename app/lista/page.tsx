import type { Metadata } from "next";
import { Suspense } from "react";
import Inicio from "@/components/Inicio";
import { catalogo } from "@/lib/catalogo";

// Lista compartida: /lista?t=<título>&l=<libro>,<libro>…
// Todo está en la dirección, sin base de datos. Los motivos personales no viajan en el enlace.
async function leer(props: PageProps<"/lista">) {
  const { t, l } = await props.searchParams;
  const slugs = [...new Set(String(l ?? "").split(","))].slice(0, 60);
  const libros = await catalogo.porSlugs(slugs);
  if (!libros.length) return undefined;
  return {
    titulo: String(t ?? "").slice(0, 70) || "Una lista para ti",
    mensaje: "",
    // De fácil a difícil, como cualquier lista de la web
    libros: libros.sort((a, b) => a.tramo - b.tramo).map(({ slug }) => ({ slug, motivo: "" })),
  };
}

export async function generateMetadata(props: PageProps<"/lista">): Promise<Metadata> {
  const lista = await leer(props);
  const titulo = `${lista?.titulo ?? "Lista"} · ¿Cómo maxear tu conocimiento?`;
  const descripcion = `Un itinerario de ${lista?.libros.length ?? 0} libros, de lo que engancha a lo que va en serio.`;
  const imagen = { width: 1200, height: 628, alt: "¿Cómo maxear tu conocimiento?" };
  return {
    title: titulo,
    description: descripcion,
    robots: { index: false }, // listas personales: no se guardan en Google
    openGraph: { title: titulo, description: descripcion, images: [{ ...imagen, url: "/opengraph-image" }] },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [{ ...imagen, url: "/twitter-image" }] },
  };
}

async function ListaCompartida(props: PageProps<"/lista">) {
  return <Inicio compartida={await leer(props)} />;
}

export default function PaginaLista(props: PageProps<"/lista">) {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <ListaCompartida {...props} />
    </Suspense>
  );
}
