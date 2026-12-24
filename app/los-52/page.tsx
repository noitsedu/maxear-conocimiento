import type { Metadata } from "next";
import Estanteria3D from "@/components/Estanteria3D";
import Marco from "@/components/Marco";
import ResumenEditorial from "@/components/ResumenEditorial";
import rutasDatos from "@/data/rutas.json";
import { aItems, catalogo } from "@/lib/catalogo";
import { resumenDe } from "@/lib/listas/resumen";

// La lista de la casa: los 52 libros originales y las rutas de «¿Por dónde empiezo?».
export const metadata: Metadata = {
  title: "La lista de la casa · ¿Cómo maxear tu conocimiento?",
  description: "52 libros, uno por semana. Entra por curiosidad y sal pensando distinto.",
  alternates: { canonical: "/los-52" },
};

export default function PaginaLos52() {
  const items = aItems(catalogo.filter((l) => l.deLaCasa), { numerar: false });
  const rutas = rutasDatos.map(({ libros, ...r }) => ({
    ...r,
    indices: libros.map((s) => {
      const i = items.findIndex((it) => it.libro.slug === s);
      if (i < 0) throw new Error(`data/rutas.json: el libro «${s}» no existe en data/libros.json`);
      return i;
    }),
  }));
  return (
    <Marco>
      <header className="px-6 text-center">
        <h1 className="font-serif text-[34px] leading-[1.08] font-semibold tracking-[-0.02em] text-tinta sm:text-[46px]">La lista de la casa</h1>
        <p className="mt-2 text-[16px] leading-snug text-balance text-tinta-2 sm:text-[19px]">52 libros, uno por semana. Entra por curiosidad y sal pensando distinto.</p>
      </header>
      <div className="mt-5 w-full">
        <Estanteria3D items={items} rutas={rutas} tituloPagina={String(metadata.title)} urlCierre="/los-52" />
      </div>
      <ResumenEditorial {...resumenDe({ items, catalogo, deLaCasa: true })} />
    </Marco>
  );
}
