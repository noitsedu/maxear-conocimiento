"use client";

import Image from "next/image";
import PortadaProvisional from "@/components/PortadaProvisional";
import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// «¿Por dónde empiezo?»: 5 rutas temáticas de 4 libros, uno de cada tramo
// (de lo que engancha a lo que va en serio). Los datos están en data/rutas.json.

// Nombre corto de cada tramo para la etiqueta bajo la portada
const NOMBRE_CORTO = { 1: "Engancharte", 2: "Despertar", 3: "Exigirte", 4: "En serio" } as const;

type Rect = { left: number; top: number; width: number; height: number };
type Item = { libro: Libro; aspecto: AspectoLibro };
export type Ruta = { id: string; pregunta: string; tema: string; descripcion: string; indices: number[] };

type Props = {
  rutas: Ruta[];
  items: Item[];
  alAbrir: (indice: number, desde: Rect) => void; // abre la ficha volando desde esta portada
};

export default function RutasLectura({ rutas, items, alAbrir }: Props) {
  return (
    <section aria-labelledby="rutas-titulo" className="mx-auto w-full max-w-[1120px] px-5 pt-24 sm:px-8 sm:pt-32">
      <header className="mx-auto max-w-[640px] text-center">
        <p className="text-[13px] font-semibold tracking-[0.06em] text-tinta-2 uppercase">Rutas de lectura</p>
        <h2 id="rutas-titulo" className="mt-2 text-[34px] leading-[1.08] font-semibold tracking-[-0.03em] text-tinta sm:text-[48px]">
          ¿Por dónde empiezo?
        </h2>
        <p className="mt-4 text-[17px] leading-snug text-balance text-tinta-2 sm:text-[19px]">
          Elige qué te apetece aprender. Cada ruta son cuatro libros, uno de cada tramo: de lo que engancha a lo que va en serio.
        </p>
      </header>

      <ol className="mt-12 flex flex-col gap-4 sm:mt-14 sm:gap-5">
        {rutas.map((ruta) => (
          <li
            key={ruta.id}
            className="grid grid-cols-1 items-center gap-6 rounded-[28px] border border-linea bg-mando p-6 shadow-[0_18px_50px_-30px_rgb(0_0_0/.35)] sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10"
          >
            {/* Pregunta */}
            <div>
              <p className="text-[12px] font-semibold tracking-[0.07em] text-tinta-2 uppercase">{ruta.tema}</p>
              <h3 className="mt-2 font-serif text-[24px] leading-tight font-semibold tracking-[-0.01em] text-balance text-tinta sm:text-[28px]">
                «{ruta.pregunta}»
              </h3>
              <p className="mt-2 text-[15px] leading-snug text-tinta-2 sm:text-[17px]">{ruta.descripcion}</p>
            </div>

            {/* Los 4 libros, en orden */}
            <div className="flex min-w-0 items-start justify-between gap-1.5 sm:gap-3 md:justify-end">
              {ruta.indices.map((i, paso) => {
                const { libro, aspecto } = items[i];
                return (
                  <div key={libro.slug} className="flex min-w-0 items-start gap-1.5 sm:gap-3">
                    {paso > 0 && (
                      <svg aria-hidden className="mt-[36px] shrink-0 text-tinta-3 sm:mt-[56px]" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        const r = (e.currentTarget.firstElementChild as HTMLElement).getBoundingClientRect();
                        alAbrir(i, { left: r.left, top: r.top, width: r.width, height: r.height });
                      }}
                      aria-label={`Paso ${paso + 1}: abrir «${libro.titulo}»`}
                      className="group flex w-[62px] min-w-0 flex-col items-center gap-2 outline-none sm:w-[80px]"
                    >
                      <span
                        className="relative block w-full overflow-hidden rounded-[3px] shadow-[0_10px_22px_-10px_rgb(0_0_0/.45)] transition duration-300 ease-libro group-hover:-translate-y-1 group-hover:shadow-[0_16px_28px_-10px_rgb(0_0_0/.5)] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-tinta"
                        style={{ aspectRatio: String(aspecto.aspecto) }}
                      >
                        {aspecto.portada ? (
                          <Image src={aspecto.portada} alt="" fill sizes="80px" className="object-cover" />
                        ) : (
                          <PortadaProvisional libro={libro} aspecto={aspecto} />
                        )}
                      </span>
                      <span className="text-center text-[11px] leading-tight font-medium text-tinta-2">
                        <span className="max-sm:hidden">{paso + 1} · </span>
                        {NOMBRE_CORTO[libro.tramo]}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
