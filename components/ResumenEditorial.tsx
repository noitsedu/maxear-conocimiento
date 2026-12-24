"use client";

import { TEXTOS } from "@/data/textos";
import type { Resumen } from "@/lib/listas/resumen";

// Resumen Editorial: dos bloques al final de cada lista. Las frases fijas están en data/textos.ts;
// lo que depende de la lista llega hecho desde lib/listas/resumen.ts.

const T = TEXTOS.resumen;
const TITULO = "font-serif text-[26px] leading-[1.15] font-semibold tracking-[-0.015em] text-balance text-tinta sm:text-[30px]";
const ENTRADA = "mt-4 text-[17px] leading-relaxed text-pretty text-tinta";

/** Lo escucha la estantería (components/Estanteria3D.tsx): vuelve arriba y abre el primer libro. */
export const ABRIR_PRIMERO = "abrir-primer-libro";

export default function ResumenEditorial({ seleccion, orden }: Resumen) {
  return (
    <section aria-label="Resumen editorial" className="mx-auto mt-20 grid w-full max-w-[960px] gap-16 px-6 pb-16 md:grid-cols-2 md:gap-14">
      <div>
        <h2 className={TITULO}>{T.seleccion.titulo}</h2>
        <p className={ENTRADA}>{T.seleccion.texto}</p>
        <dl className="mt-6 space-y-4 text-[16px] leading-relaxed">
          {seleccion.temas.map((t) => (
            <div key={t.id}>
              <dt className="font-semibold text-tinta">{t.nombre}</dt>
              <dd className="text-pretty text-tinta-2">
                {t.aporte}. {T.seleccion.prueba} «{t.prueba}».
              </dd>
            </div>
          ))}
        </dl>
        {seleccion.aviso && <p className="mt-5 text-[15px] leading-relaxed text-pretty text-tinta-2">{seleccion.aviso}</p>}
      </div>
      <div>
        <h2 className={TITULO}>{T.orden.titulo}</h2>
        <p className={ENTRADA}>{T.orden.texto}</p>
        <dl className="mt-6 space-y-4 text-[16px] leading-relaxed">
          {orden.map((t) => (
            <div key={t.id}>
              <dt className="font-semibold text-tinta">{t.nombre}</dt>
              <dd className="text-pretty text-tinta-2">
                {t.funcion} {t.medida}.
              </dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(ABRIR_PRIMERO))}
          className="mt-8 flex min-h-12 items-center rounded-full bg-tinta px-7 text-[17px] font-semibold text-fondo transition outline-none hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.97]"
        >
          {T.orden.boton}
        </button>
      </div>
    </section>
  );
}
