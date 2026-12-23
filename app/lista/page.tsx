import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccionesLista from "@/components/AccionesLista";
import Estanteria3D from "@/components/Estanteria3D";
import Marco from "@/components/Marco";
import { aItems, porSlugs } from "@/lib/catalogo";
import { avisoDe, motivoDe } from "@/lib/listas/elegir";
import { comoParametros, leerRespuestas, tituloDe } from "@/lib/listas/respuestas";

// Una lista: /lista?temas=…&nivel=…&…&l=<libro>,<libro>…
// Todo está en la dirección (respuestas y libros), así que se comparte sin base de datos.
async function leer(props: PageProps<"/lista">) {
  const p = await props.searchParams;
  const libros = porSlugs(String(p.l ?? "").split(",").slice(0, 60)).sort((a, b) => a.tramo - b.tramo);
  const respuestas = leerRespuestas(p);
  return { libros, respuestas, titulo: respuestas ? tituloDe(respuestas) : "Una lista para ti" };
}

export async function generateMetadata(props: PageProps<"/lista">): Promise<Metadata> {
  const { libros, titulo } = await leer(props);
  const title = `${titulo} · ¿Cómo maxear tu conocimiento?`;
  const description = `Una estantería de ${libros.length} libros, del más fácil al más exigente.`;
  const imagen = { width: 1200, height: 628, alt: "¿Cómo maxear tu conocimiento?" };
  return {
    title,
    description,
    robots: { index: false }, // listas personales: no hace falta que salgan en Google
    openGraph: { title, description, images: [{ ...imagen, url: "/opengraph-image" }] },
    twitter: { card: "summary_large_image", title, description, images: [{ ...imagen, url: "/twitter-image" }] },
  };
}

async function Lista(props: PageProps<"/lista">) {
  const { libros, respuestas, titulo } = await leer(props);
  if (!libros.length) redirect("/");
  const items = aItems(libros).map((it, i) => ({ ...it, motivo: respuestas ? motivoDe(libros[i], respuestas, i, libros.length) : undefined }));
  const slugs = libros.map((l) => l.slug);
  const aviso = respuestas && avisoDe(libros, respuestas);
  const parametros = respuestas ? comoParametros(respuestas).toString() : "";
  return (
    <>
      <header className="px-6 text-center">
        <h1 className="font-serif text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance text-tinta sm:text-[44px]">{titulo}</h1>
        <p className="mt-2 text-[16px] leading-snug text-balance text-tinta-2 sm:text-[19px]">
          {libros.length} {libros.length === 1 ? "libro" : "libros, del más fácil al más exigente"}.
        </p>
        {aviso && <p className="mt-1.5 text-[14px] leading-snug text-balance text-tinta-2">{aviso}</p>}
      </header>
      <AccionesLista respuestas={parametros} slugs={slugs} />
      <div className="mt-4 w-full">
        {/* «key»: cada lista estrena estantería y empieza por su primer libro */}
        <Estanteria3D key={slugs.join()} items={items} tituloPagina={`${titulo} · ¿Cómo maxear tu conocimiento?`} urlCierre={`/lista?${parametros && `${parametros}&`}l=${slugs.join(",")}`} />
      </div>
    </>
  );
}

export default function PaginaLista(props: PageProps<"/lista">) {
  return (
    <Marco>
      <Suspense fallback={<p className="pt-24 text-[17px] text-tinta-2">Colocando tus libros…</p>}>
        <Lista {...props} />
      </Suspense>
    </Marco>
  );
}
