import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Estanteria3D from "@/components/Estanteria3D";
import Marco from "@/components/Marco";
import { categorias } from "@/data/categorias";
import { aItems, catalogo, porSlugs } from "@/lib/catalogo";

// Cada libro tiene su propia dirección (/libro/sapiens…) para poder compartirlo.
// Se abre su ficha y, detrás, espera una estantería con otros libros del mismo tema.

// Imagen para compartir (la general de la web; ver app/opengraph-image.tsx)
const IMAGEN = { url: "/opengraph-image", width: 1200, height: 628, alt: "¿Cómo maxear tu conocimiento?" };

// Todas las páginas de libro se preparan al publicar: se abren al instante
export function generateStaticParams() {
  return catalogo.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(props: PageProps<"/libro/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const [libro] = porSlugs([slug]);
  if (!libro) return {};
  const titulo = `${libro.titulo} · ¿Cómo maxear tu conocimiento?`;
  const descripcion = libro.resumen || `${libro.titulo}, de ${libro.autor}`;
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
  const [libro] = porSlugs([slug]);
  if (!libro) notFound();
  // Este libro y los nueve siguientes de su tema, de fácil a difícil
  const delTema = catalogo.filter((l) => l.categoria === libro.categoria && l.slug !== slug);
  const desde = catalogo.indexOf(libro) % Math.max(1, delTema.length);
  const vecinos = [...delTema.slice(desde), ...delTema.slice(0, desde)].slice(0, 9);
  const libros = [libro, ...vecinos].sort((a, b) => a.tramo - b.tramo);
  const tema = categorias[libro.categoria].nombre;
  return (
    <Marco>
      <h1 className="px-6 text-center font-serif text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance text-tinta sm:text-[44px]">Más de {tema.toLowerCase()}</h1>
      <div className="mt-5 w-full">
        <Estanteria3D items={aItems(libros)} inicial={libros.indexOf(libro)} tituloPagina={`${tema} · ¿Cómo maxear tu conocimiento?`} urlCierre={`/lista?l=${libros.map((l) => l.slug).join(",")}`} />
      </div>
    </Marco>
  );
}
