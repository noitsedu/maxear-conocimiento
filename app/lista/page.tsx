import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccionesLista from "@/components/AccionesLista";
import Estanteria3D from "@/components/Estanteria3D";
import Marco from "@/components/Marco";
import ResumenEditorial from "@/components/ResumenEditorial";
import { TEXTOS } from "@/data/textos";
import { catalogo } from "@/lib/catalogo";
import { leerLista } from "@/lib/listas/leer";
import { resumenDe } from "@/lib/listas/resumen";

// Una lista: /lista?temas=…&nivel=…&…&l=<libro>,<libro>…
// Todo está en la dirección (respuestas y libros), así que se comparte sin base de datos.
export async function generateMetadata(props: PageProps<"/lista">): Promise<Metadata> {
  const { titulo, detalle: description } = leerLista(await props.searchParams);
  const title = `${titulo} · ¿Cómo maxear tu conocimiento?`;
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
  const { libros, items, respuestas, parametros, consulta, titulo, detalle } = leerLista(await props.searchParams);
  if (!libros.length) {
    if (!(await props.searchParams).l) redirect("/"); // sin lista en la dirección: al formulario
    return (
      <div className="flex flex-col items-center px-6 pt-24 text-center">
        <h1 className="font-serif text-[25px] leading-tight font-semibold text-balance text-tinta sm:text-[34px]">{TEXTOS.estados.listaVacia}</h1>
        <Link href="/" className="mt-7 flex min-h-12 items-center rounded-full bg-tinta px-8 text-[17px] font-semibold text-fondo transition outline-none hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta">
          {TEXTOS.acciones.crear}
        </Link>
      </div>
    );
  }
  return (
    <>
      <header className="px-6 text-center">
        <h1 className="font-serif text-[25px] leading-[1.12] font-semibold tracking-[-0.02em] text-balance text-tinta sm:text-[38px]">{titulo}</h1>
        <p className="mx-auto mt-2 max-w-[60ch] text-[16px] leading-snug text-balance text-tinta-2 sm:text-[19px]">{detalle}</p>
      </header>
      <AccionesLista respuestas={parametros} consulta={consulta} titulo={titulo} />
      <div className="mt-4 w-full">
        {/* «key»: cada lista estrena estantería y empieza por su primer libro */}
        <Estanteria3D key={consulta} items={items} tituloPagina={`${titulo} · ¿Cómo maxear tu conocimiento?`} urlCierre={`/lista?${consulta}`} esLista />
      </div>
      <ResumenEditorial {...resumenDe({ items, catalogo, respuestas })} />
    </>
  );
}

export default function PaginaLista(props: PageProps<"/lista">) {
  return (
    <Marco>
      <Suspense fallback={<p className="pt-24 text-[17px] text-tinta-2">{TEXTOS.estados.colocando}</p>}>
        <Lista {...props} />
      </Suspense>
    </Marco>
  );
}
